import {
  TherapyFilter,
  TherapyRepository,
} from '@/core/domain/repositories/therapy.repository';
import { TherapyExporterPort } from '@/core/application/ports/therapy-exporter.port';
import {
  assertValidCalendarDate,
  assertValidCalendarDateRange,
} from '@/core/domain/validation/calendar-date';

export class ExportTherapiesUseCase {
  constructor(
    private readonly therapyRepository: TherapyRepository,
    private readonly excelExporter: TherapyExporterPort
  ) {}

  async execute(filter?: TherapyFilter, titlePeriod?: string): Promise<Buffer> {
    if (filter?.startDate && filter?.endDate) {
      assertValidCalendarDateRange(filter.startDate, filter.endDate);
    } else if (filter?.startDate) {
      assertValidCalendarDate(filter.startDate);
    } else if (filter?.endDate) {
      assertValidCalendarDate(filter.endDate);
    }

    const records = await this.therapyRepository.findMany(filter);
    return this.excelExporter.exportToExcel(records, titlePeriod);
  }
}
