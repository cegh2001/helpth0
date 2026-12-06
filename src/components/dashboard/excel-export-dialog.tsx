'use client';

import { FileSpreadsheet } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ExportDialogForm } from './excel-export-form';
import type { ExportRangePayload } from './excel-export-range';

export interface ExcelExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  items: Array<{ date: string }>;
  itemLabel: string;
  fallbackPeriod: string;
  structureItems: string[];
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultPeriod?: string;
  onConfirmExport: (range: ExportRangePayload) => Promise<boolean> | boolean | void;
  isExporting: boolean;
  referenceDate?: string;
}

export function ExcelExportDialog({
  open,
  onOpenChange,
  title,
  description,
  items,
  itemLabel,
  fallbackPeriod,
  structureItems,
  defaultStartDate = '',
  defaultEndDate = '',
  defaultPeriod,
  onConfirmExport,
  isExporting,
  referenceDate,
}: ExcelExportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="flex-row items-start gap-3 text-left pr-6">
          <div className="size-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base font-bold text-slate-900">{title}</DialogTitle>
            <DialogDescription className="text-xs text-slate-500 leading-relaxed">
              {description}
            </DialogDescription>
          </div>
        </DialogHeader>

        {open && (
          <ExportDialogForm
            items={items}
            itemLabel={itemLabel}
            fallbackPeriod={fallbackPeriod}
            structureItems={structureItems}
            defaultStartDate={defaultStartDate}
            defaultEndDate={defaultEndDate}
            defaultPeriod={defaultPeriod}
            onConfirmExport={onConfirmExport}
            onClose={() => onOpenChange(false)}
            isExporting={isExporting}
            referenceDate={referenceDate}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
