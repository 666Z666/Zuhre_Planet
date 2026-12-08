 
import { router, protectedProcedure } from '../router.core';
import { z } from 'zod';
import { db } from '@/drizzle/db';
import * as schema from '@/drizzle/schema';
import { eq, and, or, desc, type SQL } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

const APPOINTMENT_WRITE_DISABLED_MESSAGE = 'Platform üzerinden randevu oluşturma, onaylama veya durum güncelleme yapılamaz.';

function rejectAppointmentWrite(): never {
  throw new TRPCError({
    code: 'FORBIDDEN',
    message: APPOINTMENT_WRITE_DISABLED_MESSAGE,
  });
}

export const appointmentRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        escortId: z.number(),
        date: z.string(),
        time: z.string(),
        duration: z.number().min(30),
        notes: z.string().optional(),
        price: z.number(),
      })
    )
    .mutation(() => {
      // Ürün sınırı: platform randevu/rezervasyon akışını yönetmez; hukuk/uyum kapsamı bağımsız incelemeye tabidir.
      // İletişim yalnız ilan sahibiyle doğrudan kurulur (contact.reveal).
      rejectAppointmentWrite();
    }),

  list: protectedProcedure
    .input(
      z.object({
        status: z.enum(schema.appointmentStatusEnum.enumValues).optional(),
        limit: z.number().int().min(1).max(100).default(20),
        page: z.number().int().min(1).default(1),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const { status, limit, page } = input;

      // appointments.escortId references escortProfiles.id (NOT users.id)
      // We must resolve the user's escortProfile.id first to match correctly
      const escortProfile = ctx.user.role === 'escort'
        ? await db.query.escortProfiles.findFirst({
            where: eq(schema.escortProfiles.userId, userId),
            columns: { id: true },
          })
        : null;

      const whereConditions: SQL[] = [
        or(
          eq(schema.appointments.customerId, userId),
          // Use escortProfile.id if user is an escort, otherwise this branch never matches
          ...(escortProfile ? [eq(schema.appointments.escortId, escortProfile.id)] : [])
        )!,
      ];

      if (status) {
          whereConditions.push(eq(schema.appointments.status, status));
      }

      const appointments = await db.query.appointments.findMany({
        where: and(...whereConditions),
        orderBy: [desc(schema.appointments.createdAt)],
        limit: limit,
        offset: (page - 1) * limit,
        with: {
            customer: { columns: { fullName: true, email: true } },
            escort: { columns: { stageName: true, displayName: true } }
        }
      });

      return appointments;
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        status: z.enum(schema.appointmentStatusEnum.enumValues),
      })
    )
    .mutation(() => rejectAppointmentWrite()),
});

export type AppointmentRouter = typeof appointmentRouter;





