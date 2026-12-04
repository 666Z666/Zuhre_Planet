import { Router, type Request, type Response } from 'express';
import { and, sql } from 'drizzle-orm';
import { db } from '@/drizzle/db';
import * as schema from '@/drizzle/schema';
import { env } from '@/config/env';
import { captureServerError } from '../monitoring';
import { buildLocationSitemap, seoIndexingEnabled } from '../lib/listing';
import { publicListingCondition } from '../lib/publicListing';

/**
 * Sistem uçları: konum site haritası ve health check.
 */
export const systemRouter = Router();

// Konum site haritası — yalnız SEO_INDEXING=true ve yeterli canlı ilanı olan sayfalar.
// Hukuki onaydan önce boş urlset döner (index.html zaten noindex).
systemRouter.get('/sitemap-locations.xml', async (_req: Request, res: Response) => {
  try {
    let rows: { city: string; district: string | null; count: number }[] = [];
    if (seoIndexingEnabled()) {
      const p = schema.escortProfiles;
      rows = await db
        .select({ city: p.city, district: p.district, count: sql<number>`count(*)::int` })
        .from(p)
        .where(and(publicListingCondition()))
        .groupBy(p.city, p.district);
    }
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(buildLocationSitemap(env.appUrl, rows));
  } catch (error) {
    captureServerError(error, { scope: 'sitemap' });
    res.status(503).type('text/plain').send('sitemap unavailable');
  }
});

systemRouter.get('/health', async (_req: Request, res: Response) => {
  try {
    await db.select({ id: schema.users.id }).from(schema.users).limit(1);
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    captureServerError(error, { scope: 'health' });
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});
