'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateDoctor } from './doctor-directory-api';
import type { DoctorListItem } from './doctor-list-item';

interface DoctorEditDialogProps {
  doctor: DoctorListItem;
  onClose: () => void;
  onUpdated: () => void;
  onError: (error: unknown) => void;
}

export function DoctorEditDialog({
  doctor,
  onClose,
  onUpdated,
  onError,
}: DoctorEditDialogProps) {
  const [name, setName] = useState(doctor.name);
  const [specialty, setSpecialty] = useState(doctor.specialty);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    try {
      await updateDoctor({ id: doctor.id, name: name.trim(), specialty: specialty.trim() });
      onUpdated();
    } catch (error) {
      onError(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex-row items-start gap-3 text-left pr-6">
          <div className="size-10 shrink-0 rounded-xl bg-blue-50 text-primary border border-blue-100 flex items-center justify-center">
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base font-bold text-slate-900">
              Editar Datos del Médico
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 leading-relaxed">
              Modifique el nombre completo o la especialidad del profesional.
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name" className="text-xs font-semibold text-slate-700">
              Nombre Completo *
            </Label>
            <Input
              id="edit-name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-spec" className="text-xs font-semibold text-slate-700">
              Especialidad / Área
            </Label>
            <Input
              id="edit-spec"
              type="text"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
              className="rounded-xl h-9 text-sm"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-xl text-xs font-medium"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="rounded-xl text-xs font-semibold px-4"
            >
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
