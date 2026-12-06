'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TimeSelect } from '@/components/ui/time-select';
import { WEEKDAY_NAMES } from '@/lib/weekday-names';
import {
  fetchDoctorSchedules,
  saveDoctorSchedules,
  type DoctorScheduleSetting,
} from './doctor-directory-api';
import type { DoctorListItem } from './doctor-list-item';

interface DoctorSchedulesDialogProps {
  doctor: DoctorListItem;
  onClose: () => void;
  onSaved: () => void;
  onError: (error: unknown) => void;
}

export function DoctorSchedulesDialog({
  doctor,
  onClose,
  onSaved,
  onError,
}: DoctorSchedulesDialogProps) {
  const [schedules, setSchedules] = useState<DoctorScheduleSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const stored = await fetchDoctorSchedules(doctor.id);
        if (!ignore) setSchedules(stored);
      } catch (error) {
        if (!ignore) {
          onError(error);
          setSchedules([]);
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    void load();
    return () => {
      ignore = true;
    };
  }, [doctor.id, onError]);

  const addSlot = () => {
    setSchedules([...schedules, { dayOfWeek: 1, startTime: '08:00', endTime: '14:00' }]);
  };

  const removeSlot = (index: number) => {
    setSchedules(schedules.filter((_, position) => position !== index));
  };

  const updateSlot = <Field extends keyof DoctorScheduleSetting>(
    index: number,
    field: Field,
    value: DoctorScheduleSetting[Field]
  ) => {
    const updated = [...schedules];
    updated[index] = { ...updated[index], [field]: value };
    setSchedules(updated);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveDoctorSchedules(doctor.id, schedules);
      onSaved();
    } catch (error) {
      onError(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="flex-row items-start gap-3 text-left pr-6">
          <div className="size-10 shrink-0 rounded-xl bg-blue-50 text-primary border border-blue-100 flex items-center justify-center">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base font-bold text-slate-900">
              Turnos Semanales: {doctor.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 leading-relaxed">
              Configure los días y rangos horarios recurrentes en los que pasa consulta.
            </DialogDescription>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Cargando horarios configurados...
          </div>
        ) : (
          <div className="space-y-3">
            {schedules.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                Este médico no tiene turnos semanales configurados.
              </p>
            ) : (
              <div className="max-h-[50vh] overflow-y-auto space-y-2.5 pr-1">
                {schedules.map((slot, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 shadow-2xs transition hover:border-slate-300"
                  >
                    <div className="w-36 shrink-0">
                      <Select
                        value={String(slot.dayOfWeek)}
                        onValueChange={(value) => updateSlot(index, 'dayOfWeek', parseInt(value))}
                      >
                        <SelectTrigger
                          aria-label={`Día del turno ${index + 1}`}
                          className="w-full bg-white text-xs h-9 font-medium shadow-2xs rounded-lg"
                        >
                          <SelectValue placeholder="Día" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl shadow-lg border-slate-200">
                          {WEEKDAY_NAMES.map((dayName, dayIndex) => (
                            <SelectItem
                              key={dayIndex}
                              value={String(dayIndex)}
                              className="text-xs font-medium cursor-pointer"
                            >
                              {dayName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <TimeSelect
                      value={slot.startTime}
                      onChange={(value) => updateSlot(index, 'startTime', value)}
                      ariaLabel={`Hora de inicio del turno ${index + 1}`}
                    />

                    <span className="text-xs text-slate-400 font-medium px-0.5">a</span>

                    <TimeSelect
                      value={slot.endTime}
                      onChange={(value) => updateSlot(index, 'endTime', value)}
                      ariaLabel={`Hora de fin del turno ${index + 1}`}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeSlot(index)}
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg h-9 w-9 shrink-0 ml-auto transition"
                      title="Eliminar turno"
                      aria-label={`Eliminar turno ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={addSlot}
              className="w-full border-dashed border-slate-300 hover:border-primary hover:text-primary hover:bg-primary/5 rounded-xl text-xs h-10 font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Agregar Turno
            </Button>
          </div>
        )}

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
            type="button"
            size="sm"
            disabled={isSaving || isLoading}
            onClick={handleSave}
            className="rounded-xl text-xs font-semibold px-4"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Guardando...' : 'Guardar Horarios'}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
