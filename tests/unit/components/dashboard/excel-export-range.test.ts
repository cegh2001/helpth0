import { describe, expect, it } from 'vitest';
import { buildDatePresets } from '@/lib/date-window';
import {
  filterExportItems,
  formatRangeSummary,
  isDateRangeInvalid,
  resolveInitialExportRange,
  resolvePeriodTitleForRange,
} from '@/components/dashboard/excel-export-range';

describe('excel-export-range', () => {
  const { presets } = buildDatePresets('2026-12-06');

  describe('resolveInitialExportRange', () => {
    it('keeps empty bounds and HISTÓRICO COMPLETO when no table filter is active', () => {
      expect(
        resolveInitialExportRange({
          defaultStartDate: '',
          defaultEndDate: '',
          defaultPeriod: 'Todo el Histórico',
          presets,
        })
      ).toStrictEqual({
        startDate: '',
        endDate: '',
        periodTitle: 'HISTÓRICO COMPLETO',
      });

      expect(
        resolveInitialExportRange({
          defaultStartDate: undefined,
          defaultEndDate: undefined,
          defaultPeriod: 'TODO EL HISTÓRICO',
          presets,
        })
      ).toStrictEqual({
        startDate: '',
        endDate: '',
        periodTitle: 'HISTÓRICO COMPLETO',
      });
    });

    it('resolves exact preset periodTitle when default dates match a preset', () => {
      expect(
        resolveInitialExportRange({
          defaultStartDate: '2026-12-01',
          defaultEndDate: '2026-12-31',
          defaultPeriod: 'Mes Completo (Diciembre 2026)',
          presets,
        })
      ).toStrictEqual({
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        periodTitle: 'DICIEMBRE 2026',
      });
    });

    it('preserves explicit custom period labels or formats custom date ranges', () => {
      expect(
        resolveInitialExportRange({
          defaultStartDate: '2026-11-10',
          defaultEndDate: '2026-11-20',
          defaultPeriod: 'Personalizado',
          presets,
        })
      ).toStrictEqual({
        startDate: '2026-11-10',
        endDate: '2026-11-20',
        periodTitle: '10/11/2026 - 20/11/2026',
      });

      expect(
        resolveInitialExportRange({
          defaultStartDate: '2026-11-10',
          defaultEndDate: '2026-11-20',
          defaultPeriod: 'JORNADA ESPECIAL',
          presets,
        })
      ).toStrictEqual({
        startDate: '2026-11-10',
        endDate: '2026-11-20',
        periodTitle: 'JORNADA ESPECIAL',
      });
    });
  });

  describe('filterExportItems', () => {
    const records = [
      { id: 'sep', date: '2026-09-30' },
      { id: 'nov-1', date: '2026-11-01' },
      { id: 'nov-15', date: '15/11/2026' },
      { id: 'dec-1', date: '2026-12-01' },
      { id: 'dec-31', date: '2026-12-31' },
      { id: 'jan-next', date: '2027-01-01' },
    ];

    it('strictly bounds Mes Completo to the selected month and excludes adjacent months', () => {
      const decMonth = presets.find((p) => p.id === 'month')!;
      const result = filterExportItems(records, decMonth.startDate, decMonth.endDate);

      expect(result.map((r) => r.id)).toStrictEqual(['dec-1', 'dec-31']);
    });

    it('supports one-sided startDate or endDate filters', () => {
      expect(
        filterExportItems(records, '2026-12-01', '').map((r) => r.id)
      ).toStrictEqual(['dec-1', 'dec-31', 'jan-next']);

      expect(
        filterExportItems(records, '', '2026-11-15').map((r) => r.id)
      ).toStrictEqual(['sep', 'nov-1', 'nov-15']);
    });

    it('returns empty array when range is inverted', () => {
      expect(filterExportItems(records, '2026-12-31', '2026-12-01')).toStrictEqual([]);
    });

    it('returns all valid records when both bounds are empty', () => {
      expect(filterExportItems(records, '', '').map((r) => r.id)).toStrictEqual([
        'sep',
        'nov-1',
        'nov-15',
        'dec-1',
        'dec-31',
        'jan-next',
      ]);
    });
  });

  describe('range formatting and validation', () => {
    it('detects inverted ranges only when both bounds are present and start > end', () => {
      expect(isDateRangeInvalid('2026-12-10', '2026-12-01')).toBe(true);
      expect(isDateRangeInvalid('2026-12-01', '2026-12-01')).toBe(false);
      expect(isDateRangeInvalid('2026-12-01', '')).toBe(false);
      expect(isDateRangeInvalid('', '2026-12-01')).toBe(false);
    });

    it('formats range summaries in DD/MM/YYYY', () => {
      expect(formatRangeSummary('', '')).toBe('Todo el histórico');
      expect(formatRangeSummary('2026-12-01', '2026-12-31')).toBe('01/12/2026 → 31/12/2026');
      expect(formatRangeSummary('2026-12-01', '')).toBe('Desde 01/12/2026');
      expect(formatRangeSummary('', '2026-12-31')).toBe('Hasta 31/12/2026');
    });

    it('resolves period titles for one-sided and preset ranges', () => {
      expect(resolvePeriodTitleForRange('', '', presets)).toBe('HISTÓRICO COMPLETO');
      expect(resolvePeriodTitleForRange('2026-12-01', '2026-12-31', presets)).toBe('DICIEMBRE 2026');
      expect(resolvePeriodTitleForRange('2026-12-05', '', presets)).toBe('Desde 05/12/2026');
      expect(resolvePeriodTitleForRange('', '2026-12-20', presets)).toBe('Hasta 20/12/2026');
    });
  });
});
