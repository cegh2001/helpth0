'use client';

import { ExcelExportDialog } from '@/components/dashboard/excel-export-dialog';
import type { ExportRangePayload } from '@/components/dashboard/excel-export-range';
import type { TherapySessionItem } from './therapy-session-item';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  therapies: TherapySessionItem[];
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  onConfirmExport: (range: ExportRangePayload) => Promise<boolean> | boolean | void;
  isExporting: boolean;
  referenceDate?: string;
}

const STRUCTURE_ITEMS = [
  'Detalle operativo por sesión con terapeuta, especialidad y día.',
  'Resumen por especialidad y distribución por profesional.',
  'Resumen semanal por método de cobro y balance de exoneraciones.',
];

export function ExportTherapiesDialog({
  open,
  onOpenChange,
  therapies,
  defaultStartDate,
  defaultEndDate,
  defaultPeriod,
  onConfirmExport,
  isExporting,
  referenceDate,
}: Props) {
  return (
    <ExcelExportDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Exportar Terapias a Excel"
      description="Defina el período que desea exportar. Genera un archivo XLSX con el detalle de sesiones y los resúmenes consolidados."
      items={therapies}
      itemLabel="sesiones"
      fallbackPeriod="TERAPIAS"
      structureItems={STRUCTURE_ITEMS}
      defaultStartDate={defaultStartDate}
      defaultEndDate={defaultEndDate}
      defaultPeriod={defaultPeriod}
      onConfirmExport={onConfirmExport}
      isExporting={isExporting}
      referenceDate={referenceDate}
    />
  );
}
