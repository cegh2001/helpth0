'use client';

import { ExcelExportDialog } from '@/components/dashboard/excel-export-dialog';
import type { ExportRangePayload } from '@/components/dashboard/excel-export-range';
import type { MedicalExamItem } from './medical-exam-item';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exams: MedicalExamItem[];
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  onConfirmExport: (range: ExportRangePayload) => Promise<boolean> | boolean | void;
  isExporting: boolean;
  referenceDate?: string;
}

const STRUCTURE_ITEMS = [
  'Detalle operativo con fecha de nacimiento, estudio y vía de pago.',
  'Resumen semanal por método de cobro (Divisas, Punto, Móvil, Efectivo).',
  'Control de casos pendientes y balance de exoneraciones.',
];

export function ExportExamsDialog({
  open,
  onOpenChange,
  exams,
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
      title="Exportar Exámenes a Excel"
      description="Defina el período que desea exportar. Genera un archivo XLSX unificado con el consolidado operativo."
      items={exams}
      itemLabel="exámenes"
      fallbackPeriod="EXÁMENES"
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
