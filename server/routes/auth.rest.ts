import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '@/drizzle/db';
import * as schema from '@/drizzle/schema';
import type { NewUser, User } from '@/drizzle/schema';
import logger from '@/lib/logger';
import { getRateLimitHeaders } from '@/lib/security/rateLimit';
import { captureServerError } from '../monitoring';
import { ensureCsrfToken } from '../csrf';
import {
  AUTH_COOKIE,
  REFRESH_COOKIE,
  issueSession,
  clearSession,
  verifyAccessToken,
  verifyRefreshToken,
  clientIp,
} from '../lib/session';
import { normalizeEmail, isDisposableEmail } from '../lib/email';
import { checkLoginRate, checkRegisterRate, TOO_MANY_ATTEMPTS } from '../lib/authRateLimit';
import { validateEscortRegistrationProfile } from '../lib/registrationProfile';
import { blindIndex } from '../lib/contactCrypto';

// Kullanıcı tarafından tetiklenmeyen sabit bcrypt karşılaştırması (zamanlama ile e-posta keşfini önler)
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer-not-a-real-password', 12);

export function publicUser(user: {
  id: number;
  email: string;
  fullName: string | null;
  role: string | null;
  isVerified: boolean | null;
  createdAt: Date | null;
}) {
  return {
    id: String(user.id),
    email: user.email,
    name: user.fullName,
    role: user.role,
    verified: user.isVerified,
    createdAt: user.createdAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

export async function getActiveUserById(userId: number): Promise<User | null | 'banned'> {
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, userId),
  });

  if (!user) {
    return null;
  }

  if (user.isBanned) {
    const isExpired = user.banExpiresAt ? user.banExpiresAt <= new Date() : false;

    if (isExpired) {
      const [updatedUser] = await db.update(schema.users)
        .set({ isBanned: false, banExpiresAt: null })
        .where(eq(schema.users.id, user.id))
        .returning();

      return updatedUser ?? user;
    }

    return 'banned';
  }

  return user;
}

/**
 * Çerez tabanlı REST kimlik doğrulama uçları (/api/auth/*).
 * tRPC auth.router ile aynı oturum kaynağını (lib/session) paylaşır.
 */
export const authRestRouter = Router();

// İstemci state değiştiren isteklerden önce buradan CSRF token alır
authRestRouter.get('/csrf', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ csrfToken: ensureCsrfToken(req, res) });
});

authRestRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || typeof password !== 'string' || password.length === 0 || password.length > 256) {
      return res.status(400).json({ message: 'E-posta ve şifre gereklidir.' });
    }

    const limit = checkLoginRate(email, clientIp(req));
    Object.entries(getRateLimitHeaders(limit)).forEach(([key, value]) => res.setHeader(key, value));
    if (!limit.allowed) {
      return res.status(429).json({ message: TOO_MANY_ATTEMPTS, retryAfter: limit.retryAfter });
    }

    const user = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });

    const isValid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !isValid) {
      return res.status(401).json({ message: 'E-posta veya şifre hatalı.' });
    }

    const activeUser = await getActiveUserById(user.id);
    if (activeUser === 'banned') {
      return res.status(403).json({ message: 'Hesabınız askıya alındı.' });
    }
    if (!activeUser) {
      return res.status(401).json({ message: 'E-posta veya şifre hatalı.' });
    }

    issueSession(res, activeUser);
    // Token'lar yalnızca HttpOnly çerezde taşınır; JS tarafına verilmez (XSS ile çalınamaz)
    return res.json({ user: publicUser(activeUser) });
  } catch (err) {
    captureServerError(err, { scope: 'auth', action: 'login' });
    logger.error(`Login error: ${err}`);
    return res.status(500).json({ message: 'Sunucu hatası' });
  }
});

authRestRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { password, name, role, phone, termsAccepted } = req.body ?? {};
    const email = normalizeEmail(req.body?.email);

    const limit = checkRegisterRate(clientIp(req));
    if (!limit.allowed) {
      return res.status(429).json({ message: TOO_MANY_ATTEMPTS, retryAfter: limit.retryAfter });
    }

    if (!email || typeof name !== 'string' || name.trim().length < 2 || name.length > 120) {
      return res.status(400).json({ message: 'Eksik veya geçersiz kayıt bilgileri.' });
    }

    if (isDisposableEmail(email)) {
      return res.status(400).json({ message: 'Geçici e-posta adresleriyle kayıt olunamaz.' });
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 256) {
      return res.status(400).json({ message: 'Şifre en az 8 karakter olmalıdır.' });
    }

    if (termsAccepted !== true) {
      return res.status(400).json({ message: 'Kullanım koşullarını kabul etmelisiniz.' });
    }

    if (phone !== undefined && phone !== null && phone !== '' && (typeof phone !== 'string' || !/^[+\d\s()-]{10,20}$/.test(phone))) {
      return res.status(400).json({ message: 'Geçerli bir telefon numarası girin.' });
    }

    const normalizedRole = role === 'escort' ? 'escort' : 'customer';
    const escortProfile = normalizedRole === 'escort'
      ? validateEscortRegistrationProfile(req.body?.profile)
      : undefined;
    if (normalizedRole === 'escort' && !escortProfile) {
      return res.status(400).json({ message: 'Escort kaydı için 18+ yaş beyanı ve Anadolu Yakası ilçesi seçmelisiniz.' });
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });
    if (existingUser) {
      return res.status(409).json({ message: 'Bu e-posta zaten kayıtlı.' });
    }

    if (phone) {
      const existingPhone = await db.query.users.findFirst({
        where: eq(schema.users.phoneNumber, String(phone)),
      });
      if (existingPhone) {
        return res.status(409).json({ message: 'Bu telefon zaten kayıtlı.' });
      }
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const [newUser] = await db.insert(schema.users).values({
      email,
      passwordHash,
      fullName: name.trim(),
      role: normalizedRole,
      phoneNumber: phone ? String(phone) : null,
      provider: 'email',
      signupIpHash: blindIndex('ip', clientIp(req)),
      hasAcceptedTerms: true,
      termsAcceptedAt: new Date(),
      isProfileComplete: true,
    }).returning();

    if (normalizedRole === 'escort' && escortProfile) {
      await db.insert(schema.escortProfiles).values({
        userId: newUser.id,
        stageName: newUser.fullName ?? 'Escort',
        age: escortProfile.age,
        city: escortProfile.city,
        district: escortProfile.district,
        visibilityStatus: 'hidden',
      }).onConflictDoNothing();
    } else {
      await db.insert(schema.customerProfiles).values({
        userId: newUser.id,
      }).onConflictDoNothing();
    }

    issueSession(res, newUser);
    return res.status(201).json({ user: publicUser(newUser) });
  } catch (err) {
    captureServerError(err, { scope: 'auth', action: 'register' });
    logger.error(`Register error: ${err}`);
    return res.status(500).json({ message: 'Kayıt sırasında sunucu hatası.' });
  }
});

authRestRouter.get('/me', async (req: Request, res: Response) => {
  try {
    const token = req.cookies[AUTH_COOKIE];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = verifyAccessToken(token);

    const user = await getActiveUserById(decoded.userId);

    if (user === 'banned') return res.status(403).json({ message: 'Account suspended' });
    if (!user) return res.status(401).json({ message: 'User not found' });

    res.json(publicUser(user));
  } catch (err) {
    captureServerError(err, { scope: 'auth', action: 'me' });
    logger.error(`Auth/me error: ${err}`);
    res.status(401).json({ message: 'Invalid token' });
  }
});

authRestRouter.post('/logout', (_req: Request, res: Response) => {
  clearSession(res);
  res.json({ message: 'Logged out successfully' });
});

authRestRouter.post('/refresh', async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE];
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token bulunamadı.' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await getActiveUserById(decoded.userId);

    if (user === 'banned') {
      clearSession(res);
      return res.status(403).json({ message: 'Hesabınız askıya alındı.' });
    }

    if (!user) {
      clearSession(res);
      return res.status(401).json({ message: 'Kullanıcı bulunamadı.' });
    }

    issueSession(res, user);
    return res.json({ success: true });
  } catch (err) {
    captureServerError(err, { scope: 'auth', action: 'refresh' });
    logger.error(`Refresh token error: ${err}`);
    return res.status(401).json({ message: 'Refresh token geçersiz.' });
  }
});

authRestRouter.patch('/profile', async (req: Request, res: Response) => {
  try {
    const token = req.cookies[AUTH_COOKIE];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    let decoded: { userId: number };
    try {
      decoded = verifyAccessToken(token);
    } catch {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const currentUser = await getActiveUserById(decoded.userId);
    if (currentUser === 'banned') {
      return res.status(403).json({ message: 'Hesabınız askıya alındı.' });
    }
    if (!currentUser) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
    }

    const updatePayload: Partial<NewUser> = {};
    const { name, phone } = req.body ?? {};

    if (typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 120) {
      updatePayload.fullName = name.trim();
    }

    if (typeof phone === 'string' && /^[+\d\s()-]{10,20}$/.test(phone.trim()) && phone.trim() !== currentUser.phoneNumber) {
      const existingPhone = await db.query.users.findFirst({
        where: eq(schema.users.phoneNumber, phone.trim()),
      });
      if (existingPhone && existingPhone.id !== currentUser.id) {
        return res.status(409).json({ message: 'Bu telefon başka bir hesapta kullanılıyor.' });
      }
      updatePayload.phoneNumber = phone.trim();
    }

    if (Object.keys(updatePayload).length === 0) {
      return res.json(publicUser(currentUser));
    }

    const [updatedUser] = await db.update(schema.users)
      .set(updatePayload)
      .where(eq(schema.users.id, currentUser.id))
      .returning();

    return res.json(publicUser(updatedUser));
  } catch (err) {
    captureServerError(err, { scope: 'auth', action: 'profile_update' });
    logger.error(`Profile update error: ${err}`);
    return res.status(500).json({ message: 'Profil güncellenemedi.' });
  }
});
