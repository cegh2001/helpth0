import {
  ConsultationFilter,
  ConsultationRepository,
} from '@/core/domain/repositories/consultation.repository';
import { ConsultationExporterPort } from '@/core/application/ports/consultation-exporter.port';
import {
  assertValidCalendarDate,
  assertValidCalendarDateRange,
} from '@/core/domain/validation/calendar-date';

export class ExportConsultationsUseCase {
  constructor(
    private readonly consultationRepository: ConsultationRepository,
    private readonly excelExporter: ConsultationExporterPort
  ) {}

  async execute(filter?: ConsultationFilter, titlePeriod?: string): Promise<Buffer> {
    if (filter?.startDate && filter?.endDate) {
      assertValidCalendarDateRange(filter.startDate, filter.endDate);
    } else if (filter?.startDate) {
      assertValidCalendarDate(filter.startDate);
    } else if (filter?.endDate) {
      assertValidCalendarDate(filter.endDate);
    }

    const records = await this.consultationRepository.findMany(filter);
    return this.excelExporter.exportToExcel(records, titlePeriod);
  }
}
