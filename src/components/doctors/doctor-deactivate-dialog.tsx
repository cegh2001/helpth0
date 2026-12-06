'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { deactivateDoctor } from './doctor-directory-api';
import type { DoctorListItem } from './doctor-list-item';

interface DoctorDeactivateDialogProps {
  doctor: DoctorListItem;
  onClose: () => void;
  onDeactivated: () => void;
  onError: (error: unknown) => void;
}

export function DoctorDeactivateDialog({
  doctor,
  onClose,
  onDeactivated,
  onError,
}: DoctorDeactivateDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeactivate = async () => {
    setIsDeleting(true);
    try {
      await deactivateDoctor(doctor.id);
      onDeactivated();
    } catch (error) {
      onError(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex-row items-start gap-3 text-left pr-6">
          <div className="size-10 shrink-0 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base font-bold text-slate-900">
              ¿Desactivar al Dr. {doctor.name}?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 leading-relaxed">
              El profesional dejará de aparecer en la operación diaria. Sus turnos y conteos
              históricos se conservarán en los reportes.
            </DialogDescription>
          </div>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDeleting}
            onClick={onClose}
            className="rounded-xl text-xs font-medium"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={handleDeactivate}
            className="rounded-xl text-xs font-semibold px-4"
          >
            {isDeleting ? 'Desactivando...' : 'Desactivar Médico'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
