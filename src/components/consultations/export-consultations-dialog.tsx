'use client';

import { ExcelExportDialog } from '@/components/dashboard/excel-export-dialog';
import type { ExportRangePayload } from '@/components/dashboard/excel-export-range';
import type { ConsultationItem } from './consultation-item';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  consultations: ConsultationItem[];
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  onConfirmExport: (range: ExportRangePayload) => Promise<boolean> | boolean | void;
  isExporting: boolean;
  referenceDate?: string;
}

const STRUCTURE_ITEMS = [
  'Detalle operativo de consultas con método de cobro y tasa BCV.',
  'Consolidado por especialidad médica y distribución semanal.',
  'Control de casos pendientes y balance de exoneraciones.',
];

export function ExportConsultationsDialog({
  open,
  onOpenChange,
  consultations,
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
      title="Exportar Consultas a Excel"
      description="Defina el período que desea exportar. El archivo incluirá el detalle de consultas y los resúmenes consolidados."
      items={consultations}
      itemLabel="consultas"
      fallbackPeriod="CONSULTAS"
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
