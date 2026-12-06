import { formatLocalDate, normalizeToIsoDate } from '@/lib/date-utils';

/**
 * Canonical Spanish month names for UI display and export period titles.
 */
export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export const MONTH_SHORT_NAMES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

export interface MonthWindow {
  label: string;
  periodTitle: string;
  monthName: string;
  monthShort: string;
  year: number;
  month: number;
  start: string;
  end: string;
  lastDay: number;
}

export type PresetId = 'month' | 'prevMonth' | 'sem1' | 'sem2' | 'sem3' | 'sem4' | 'all';

export interface DatePresetItem {
  id: PresetId;
  buttonLabel: string;
  tableLabel: string;
  periodTitle: string;
  startDate: string;
  endDate: string;
}

export interface DatePresetsConfig {
  window: MonthWindow;
  presets: DatePresetItem[];
  getPreset: (id: PresetId) => DatePresetItem;
}

/**
 * Resolves the calendar month window for a given reference date (any valid date format),
 * falling back to the current local system date if omitted or invalid.
 */
export function resolveMonthWindow(referenceDate?: string): MonthWindow {
  const iso = normalizeToIsoDate(referenceDate) || formatLocalDate();
  const parsed = new Date(`${iso}T00:00:00.000Z`);

  const year = parsed.getUTCFullYear();
  const month = parsed.getUTCMonth() + 1;
  const mStr = String(month).padStart(2, '0');
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lastDayStr = String(lastDay).padStart(2, '0');

  const monthName = MONTH_NAMES[month - 1];
  const monthShort = MONTH_SHORT_NAMES[month - 1];
  const label = `${monthName} ${year}`;
  const periodTitle = `${monthName.toUpperCase()} ${year}`;

  return {
    label,
    periodTitle,
    monthName,
    monthShort,
    year,
    month,
    start: `${year}-${mStr}-01`,
    end: `${year}-${mStr}-${lastDayStr}`,
    lastDay,
  };
}

function resolvePreviousMonthWindow(window: MonthWindow): MonthWindow {
  const prevIso = new Date(Date.UTC(window.year, window.month - 2, 1))
    .toISOString()
    .slice(0, 10);
  return resolveMonthWindow(prevIso);
}

/**
 * Builds standard date presets (month, prevMonth, sem1..sem4, all) relative to a reference date.
 */
export function buildDatePresets(referenceDate?: string): DatePresetsConfig {
  const window = resolveMonthWindow(referenceDate);
  const prevWindow = resolvePreviousMonthWindow(window);
  const { year, month, lastDay, monthName, monthShort, periodTitle } = window;
  const mStr = String(month).padStart(2, '0');
  const lastDayStr = String(lastDay).padStart(2, '0');

  const presets: DatePresetItem[] = [
    {
      id: 'month',
      buttonLabel: `Mes Completo (${monthShort} ${year})`,
      tableLabel: `Mes Completo (${monthName} ${year})`,
      periodTitle,
      startDate: `${year}-${mStr}-01`,
      endDate: `${year}-${mStr}-${lastDayStr}`,
    },
    {
      id: 'prevMonth',
      buttonLabel: `Mes Anterior (${prevWindow.monthShort} ${prevWindow.year})`,
      tableLabel: `Mes Anterior (${prevWindow.monthName} ${prevWindow.year})`,
      periodTitle: prevWindow.periodTitle,
      startDate: prevWindow.start,
      endDate: prevWindow.end,
    },
    {
      id: 'sem1',
      buttonLabel: 'Sem. 1 (1-7)',
      tableLabel: `Semana 1 (1-7 ${monthShort})`,
      periodTitle: `SEMANA 1 ${periodTitle}`,
      startDate: `${year}-${mStr}-01`,
      endDate: `${year}-${mStr}-07`,
    },
    {
      id: 'sem2',
      buttonLabel: 'Sem. 2 (8-14)',
      tableLabel: `Semana 2 (8-14 ${monthShort})`,
      periodTitle: `SEMANA 2 ${periodTitle}`,
      startDate: `${year}-${mStr}-08`,
      endDate: `${year}-${mStr}-14`,
    },
    {
      id: 'sem3',
      buttonLabel: 'Sem. 3 (15-21)',
      tableLabel: `Semana 3 (15-21 ${monthShort})`,
      periodTitle: `SEMANA 3 ${periodTitle}`,
      startDate: `${year}-${mStr}-15`,
      endDate: `${year}-${mStr}-21`,
    },
    {
      id: 'sem4',
      buttonLabel: 'Sem. 4 (22+)',
      tableLabel: `Semana 4 (22+ ${monthShort})`,
      periodTitle: `SEMANA 4 ${periodTitle}`,
      startDate: `${year}-${mStr}-22`,
      endDate: `${year}-${mStr}-${lastDayStr}`,
    },
    {
      id: 'all',
      buttonLabel: 'Todo',
      tableLabel: 'Todo el Histórico',
      periodTitle: 'HISTÓRICO COMPLETO',
      startDate: '',
      endDate: '',
    },
  ];

  const presetMap = new Map<PresetId, DatePresetItem>(
    presets.map((p) => [p.id, p])
  );

  return {
    window,
    presets,
    getPreset: (id: PresetId) =>
      presetMap.get(id) ?? presets[presets.length - 1],
  };
}

/**
 * Returns the ID of the preset matching the given start and end dates, or null if custom.
 */
export function matchActivePreset(
  presets: DatePresetItem[],
  startDate: string,
  endDate: string
): PresetId | null {
  const matched = presets.find(
    (preset) => preset.startDate === startDate && preset.endDate === endDate
  );
  return matched ? matched.id : null;
}

/**
 * Extracts the latest canonical ISO date string (YYYY-MM-DD) from a collection of records or dates.
 */
export function getLatestDate(
  items: Array<{ date?: unknown } | unknown>
): string | undefined {
  let max: string | undefined;

  for (const item of items) {
    if (!item) continue;
    const rawDate =
      typeof item === 'object' && item !== null && 'date' in item
        ? (item as { date?: unknown }).date
        : item;
    const isoDate = normalizeToIsoDate(rawDate);
    if (isoDate) {
      if (!max || isoDate > max) {
        max = isoDate;
      }
    }
  }

  return max;
}
