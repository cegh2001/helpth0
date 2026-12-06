import { formatDisplayDate, normalizeToIsoDate } from '@/lib/date-utils';
import { DatePresetItem, matchActivePreset } from '@/lib/date-window';

export interface ExportRangePayload {
  startDate?: string;
  endDate?: string;
  period: string;
}

export interface InitialExportRangeParams {
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  presets: DatePresetItem[];
}

export interface InitialExportRangeResult {
  startDate: string;
  endDate: string;
  periodTitle: string;
}

const GENERIC_PERIOD_LABELS = new Set([
  'Todo el Histórico',
  'TODO EL HISTÓRICO',
  'Personalizado',
]);

/**
 * Checks whether a calendar date range has an inverted start/end boundary.
 */
export function isDateRangeInvalid(startDate: string, endDate: string): boolean {
  return Boolean(startDate && endDate && startDate > endDate);
}

/**
 * Computes the period title corresponding to a date range and preset list.
 */
export function resolvePeriodTitleForRange(
  startDate: string,
  endDate: string,
  presets: DatePresetItem[]
): string {
  if (!startDate && !endDate) {
    return 'HISTÓRICO COMPLETO';
  }

  const matchedId = matchActivePreset(presets, startDate, endDate);
  if (matchedId) {
    const preset = presets.find((item) => item.id === matchedId);
    if (preset) return preset.periodTitle;
  }

  if (startDate && endDate) {
    return `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`;
  }

  if (startDate) {
    return `Desde ${formatDisplayDate(startDate)}`;
  }

  return `Hasta ${formatDisplayDate(endDate)}`;
}

/**
 * Resolves the initial dates and period title when opening an export dialog.
 * Never assigns a month title when both date bounds are empty.
 */
export function resolveInitialExportRange({
  defaultStartDate,
  defaultEndDate,
  defaultPeriod,
  presets,
}: InitialExportRangeParams): InitialExportRangeResult {
  const startDate = normalizeToIsoDate(defaultStartDate);
  const endDate = normalizeToIsoDate(defaultEndDate);

  if (!startDate && !endDate) {
    return {
      startDate: '',
      endDate: '',
      periodTitle: 'HISTÓRICO COMPLETO',
    };
  }

  const matchedId = matchActivePreset(presets, startDate, endDate);
  if (matchedId) {
    const preset = presets.find((item) => item.id === matchedId);
    if (preset) {
      return {
        startDate,
        endDate,
        periodTitle: preset.periodTitle,
      };
    }
  }

  const trimmedPeriod = defaultPeriod?.trim() ?? '';
  if (trimmedPeriod && !GENERIC_PERIOD_LABELS.has(trimmedPeriod)) {
    return {
      startDate,
      endDate,
      periodTitle: trimmedPeriod,
    };
  }

  return {
    startDate,
    endDate,
    periodTitle: resolvePeriodTitleForRange(startDate, endDate, presets),
  };
}

/**
 * Filters records by canonical ISO calendar date bounds (inclusive).
 */
export function filterExportItems<T extends { date: string }>(
  items: T[],
  startDate: string,
  endDate: string
): T[] {
  if (isDateRangeInvalid(startDate, endDate)) {
    return [];
  }

  return items.filter((item) => {
    const iso = normalizeToIsoDate(item.date);
    if (!iso) return false;
    if (startDate && iso < startDate) return false;
    if (endDate && iso > endDate) return false;
    return true;
  });
}

/**
 * Formats a concise human-readable summary of the selected date range.
 */
export function formatRangeSummary(startDate: string, endDate: string): string {
  if (!startDate && !endDate) {
    return 'Todo el histórico';
  }
  if (startDate && endDate) {
    return `${formatDisplayDate(startDate)} → ${formatDisplayDate(endDate)}`;
  }
  if (startDate) {
    return `Desde ${formatDisplayDate(startDate)}`;
  }
  return `Hasta ${formatDisplayDate(endDate)}`;
}
