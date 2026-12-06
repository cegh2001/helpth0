import { describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/generated/prisma/client';
import { PrismaConsultationRepository } from '@/infrastructure/persistence/repositories/prisma-consultation.repository';
import { PrismaMedicalExamRepository } from '@/infrastructure/persistence/repositories/prisma-medical-exam.repository';
import { PrismaTherapyRepository } from '@/infrastructure/persistence/repositories/prisma-therapy.repository';

describe('Prisma repositories date range filtering', () => {
  it('applies bounded, one-sided, and unbounded date filters in PrismaConsultationRepository', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = { consultation: { findMany } } as unknown as PrismaClient;
    const repo = new PrismaConsultationRepository(prisma);

    await repo.findMany({ startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01', lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({ startDate: '2026-12-01' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({ endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({});
    expect(findMany).toHaveBeenLastCalledWith({
      where: {},
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });
  });

  it('applies bounded, one-sided, and unbounded date filters in PrismaMedicalExamRepository', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = { medicalExam: { findMany } } as unknown as PrismaClient;
    const repo = new PrismaMedicalExamRepository(prisma);

    await repo.findMany({ startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01', lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({ startDate: '2026-12-01' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({ endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    await repo.findMany({});
    expect(findMany).toHaveBeenLastCalledWith({
      where: {},
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });
  });

  it('applies bounded, one-sided, and unbounded date filters in PrismaTherapyRepository', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = { therapySession: { findMany } } as unknown as PrismaClient;
    const repo = new PrismaTherapyRepository(prisma);

    await repo.findMany({ startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01', lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { therapistName: 'asc' }, { sessionIndex: 'asc' }],
    });

    await repo.findMany({ startDate: '2026-12-01' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { gte: '2026-12-01' } },
      orderBy: [{ date: 'asc' }, { therapistName: 'asc' }, { sessionIndex: 'asc' }],
    });

    await repo.findMany({ endDate: '2026-12-31' });
    expect(findMany).toHaveBeenLastCalledWith({
      where: { date: { lte: '2026-12-31' } },
      orderBy: [{ date: 'asc' }, { therapistName: 'asc' }, { sessionIndex: 'asc' }],
    });

    await repo.findMany({});
    expect(findMany).toHaveBeenLastCalledWith({
      where: {},
      orderBy: [{ date: 'asc' }, { therapistName: 'asc' }, { sessionIndex: 'asc' }],
    });
  });
});
