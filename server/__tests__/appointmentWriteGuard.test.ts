import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  select: vi.fn(),
  update: vi.fn(),
  insert: vi.fn(),
  query: {},
}));

vi.mock('@/drizzle/db', () => ({ db }));
vi.mock('../router.core', async () => {
  const { initTRPC } = await import('@trpc/server');
  const testRouter = initTRPC.context<Record<string, never>>().create();
  return {
    router: testRouter.router,
    protectedProcedure: testRouter.procedure,
  };
});

import { appointmentRouter } from '../routers/appointment.router';

const caller = appointmentRouter.createCaller({} as never);
const blockedError = {
  code: 'FORBIDDEN',
  message: 'Platform üzerinden randevu oluşturma, onaylama veya durum güncelleme yapılamaz.',
};

describe('appointment write guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('randevu oluşturmayı reddeder', async () => {
    await expect(caller.create({
      escortId: 12,
      date: '2026-11-20',
      time: '12:00',
      duration: 60,
      price: 100,
    })).rejects.toMatchObject(blockedError);
  });

  it('tamamlandı durumunu reddeder ve puan/DB yazımı yapmaz', async () => {
    await expect(caller.updateStatus({
      appointmentId: 42,
      status: 'completed',
    })).rejects.toMatchObject(blockedError);

    expect(db.update).not.toHaveBeenCalled();
    expect(db.insert).not.toHaveBeenCalled();
  });
});
