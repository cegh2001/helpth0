'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  Loader2,
  X,
} from 'lucide-react';
import { DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { buildDatePresets, matchActivePreset, PresetId } from '@/lib/date-window';
import { cn } from '@/lib/class-names';
import {
  ExportRangePayload,
  filterExportItems,
  formatRangeSummary,
  isDateRangeInvalid,
  resolveInitialExportRange,
  resolvePeriodTitleForRange,
} from './excel-export-range';

export interface ExportDialogFormProps {
  items: Array<{ date: string }>;
  itemLabel: string;
  fallbackPeriod: string;
  structureItems: string[];
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  onConfirmExport: (range: ExportRangePayload) => Promise<boolean> | boolean | void;
  onClose: () => void;
  isExporting: boolean;
  referenceDate?: string;
}

export function ExportDialogForm({
  items,
  itemLabel,
  fallbackPeriod,
  structureItems,
  defaultStartDate,
  defaultEndDate,
  defaultPeriod,
  onConfirmExport,
  onClose,
  isExporting,
  referenceDate,
}: ExportDialogFormProps) {
  const { window, presets, getPreset } = useMemo(
    () => buildDatePresets(referenceDate),
    [referenceDate]
  );

  const initial = useMemo(
    () =>
      resolveInitialExportRange({
        defaultStartDate,
        defaultEndDate,
        defaultPeriod,
        presets,
      }),
    [defaultStartDate, defaultEndDate, defaultPeriod, presets]
  );

  const [startDate, setStartDate] = useState(initial.startDate);
  const [endDate, setEndDate] = useState(initial.endDate);
  const [periodTitle, setPeriodTitle] = useState(initial.periodTitle);
  const [isTitleCustomized, setIsTitleCustomized] = useState(false);

  const activePreset = useMemo(
    () => matchActivePreset(presets, startDate, endDate),
    [presets, startDate, endDate]
  );

  const hasInvalidRange = isDateRangeInvalid(startDate, endDate);

  const matchingCount = useMemo(
    () => filterExportItems(items, startDate, endDate).length,
    [items, startDate, endDate]
  );

  const applyDates = (nextStart: string, nextEnd: string) => {
    setStartDate(nextStart);
    setEndDate(nextEnd);
    if (!isTitleCustomized) {
      setPeriodTitle(resolvePeriodTitleForRange(nextStart, nextEnd, presets));
    }
  };

  const handleApplyPreset = (presetId: PresetId) => {
    const preset = getPreset(presetId);
    setStartDate(preset.startDate);
    setEndDate(preset.endDate);
    setPeriodTitle(preset.periodTitle);
    setIsTitleCustomized(false);
  };

  const handleDownload = async () => {
    const result = await onConfirmExport({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      period: periodTitle.trim() || fallbackPeriod,
    });
    if (result !== false) {
      onClose();
    }
  };

  const dateFields = [
    {
      key: 'start',
      label: 'Fecha inicial',
      value: startDate,
      placeholder: 'Desde (opcional)',
      clearLabel: 'Limpiar fecha inicial',
      pickerLabel: 'Seleccionar fecha inicial de exportación',
      onChange: (nextStart: string) => applyDates(nextStart, endDate),
      onClear: () => applyDates('', endDate),
    },
    {
      key: 'end',
      label: 'Fecha final',
      value: endDate,
      placeholder: 'Hasta (opcional)',
      clearLabel: 'Limpiar fecha final',
      pickerLabel: 'Seleccionar fecha final de exportación',
      onChange: (nextEnd: string) => applyDates(startDate, nextEnd),
      onClear: () => applyDates(startDate, ''),
    },
  ];

  return (
    <>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-600">Atajos rápidos</Label>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer',
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-200 font-semibold'
                      : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                  )}
                >
                  {preset.buttonLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {dateFields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-slate-700">{field.label}</Label>
                {field.value && (
                  <button
                    type="button"
                    onClick={field.onClear}
                    aria-label={field.clearLabel}
                    className="text-[11px] text-slate-400 hover:text-slate-700 inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                placeholder={field.placeholder}
                ariaLabel={field.pickerLabel}
                className="w-full"
              />
            </div>
          ))}
        </div>

        {hasInvalidRange && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>La fecha inicial no puede ser posterior a la fecha final.</span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="export-period-title" className="text-xs font-semibold text-slate-700">
            Título del período en reporte
          </Label>
          <Input
            id="export-period-title"
            type="text"
            value={periodTitle}
            onChange={(event) => {
              setPeriodTitle(event.target.value);
              setIsTitleCustomized(true);
            }}
            placeholder={`Ej: ${window.periodTitle}`}
            className="h-9 rounded-xl text-xs font-medium"
          />
        </div>

        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs flex flex-wrap items-center justify-between gap-2 text-emerald-950">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>{matchingCount}</strong> {itemLabel} en el rango
            </span>
          </div>
          <span className="text-[11px] font-mono text-emerald-800 bg-white px-2.5 py-0.5 rounded-md border border-emerald-200">
            {formatRangeSummary(startDate, endDate)}
          </span>
        </div>

        <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
          <p className="font-semibold text-slate-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Contenido del archivo (.xlsx)</span>
          </p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-600 ml-1">
            {structureItems.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isExporting}
          className="rounded-xl text-xs font-medium"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={handleDownload}
          disabled={isExporting || matchingCount === 0 || hasInvalidRange}
          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold px-4"
        >
          {isExporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>{isExporting ? 'Generando Excel...' : `Exportar Excel (${matchingCount})`}</span>
        </Button>
      </DialogFooter>
    </>
  );
}
