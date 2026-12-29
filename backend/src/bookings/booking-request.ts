import { BadRequestException } from '@nestjs/common';

export type BookingSchedule =
  | { kind: 'appointment'; slotId: string }
  | {
      kind: 'flexible';
      startDate: string;
      duration: { value: number; unit: 'minute' | 'hour' | 'day' };
    }
  | { kind: 'request' };

export interface BookingHorseInput {
  horseId: string;
  role: 'mare' | 'stallion' | 'other';
}

export interface BookingRequest {
  serviceId?: string;
  packageId?: string;
  horses: BookingHorseInput[];
  schedule: BookingSchedule;
  location?: { address: string; regionId?: string; notes?: string };
  details?: Record<string, string>;
  customerNote?: string;
}

export function parseBookingRequest(value: unknown): BookingRequest {
  const body = object(value, 'body', [
    'serviceId',
    'packageId',
    'horses',
    'schedule',
    'location',
    'details',
    'customerNote',
  ]);
  if ((body.serviceId === undefined) === (body.packageId === undefined)) {
    fail('body', 'Select exactly one service or package.');
  }
  const serviceId = body.serviceId === undefined ? undefined : id(body.serviceId, 'serviceId');
  const packageId =
    body.packageId === undefined ? undefined : id(body.packageId, 'packageId');
  const horses = parseHorses(body.horses);
  const schedule = parseSchedule(body.schedule);
  const location = parseLocation(body.location);
  const details = parseDetails(body.details);
  const customerNote = optionalText(body.customerNote, 'customerNote', 1000);
  return {
    serviceId,
    packageId,
    horses,
    schedule,
    location,
    details,
    customerNote,
  };
}

export function assertScheduleMatchesMethod(
  request: BookingRequest,
  method: string,
  locationRequired = false,
): void {
  const expected =
    method === 'appointment'
      ? 'appointment'
      : method === 'flexible'
        ? 'flexible'
        : method === 'breeding' || method === 'request' || method === 'package_request'
          ? 'request'
          : undefined;
  if (!expected)
    fail('serviceId', 'This service has an unsupported booking method.');
  if (request.schedule.kind !== expected) {
    fail(
      'schedule.kind',
      `This service requires the ${expected} schedule form.`,
    );
  }

  if (
    (method === 'breeding' || method === 'flexible' || method === 'request') &&
    !request.horses.length
  ) {
    fail('horses', 'Select at least one relevant horse for this service.');
  }
  if (method === 'package_request') {
    if (request.horses.filter(({ role }) => role === 'mare').length !== 1) {
      fail('horses', 'Select exactly one mare for this package.');
    }
    if (!request.details?.requestText?.trim()) {
      fail('details.requestText', 'Breeding or insemination details are required.');
    }
  }
  if (method === 'request') {
    if (locationRequired && !request.location)
      fail('location', 'A location is required for this request.');
    if (!request.details?.requestText?.trim()) {
      fail('details.requestText', 'Service request details are required.');
    }
  }
}

export function durationInterval(schedule: BookingSchedule): string | null {
  if (schedule.kind !== 'flexible') return null;
  return `${schedule.duration.value} ${schedule.duration.unit}`;
}

function parseHorses(value: unknown): BookingHorseInput[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) fail('horses', 'Must be an array.');
  return value.map((item, index) => {
    const horse = object(item, `horses[${index}]`, ['horseId', 'role']);
    const role = horse.role;
    if (role !== 'mare' && role !== 'stallion' && role !== 'other') {
      fail(`horses[${index}].role`, 'Must be mare, stallion, or other.');
    }
    return { horseId: id(horse.horseId, `horses[${index}].horseId`), role };
  });
}

function parseSchedule(value: unknown): BookingSchedule {
  const schedule = object(value, 'schedule');
  if (schedule.kind === 'appointment') {
    const input = object(value, 'schedule', ['kind', 'slotId']);
    return { kind: 'appointment', slotId: id(input.slotId, 'schedule.slotId') };
  }
  if (schedule.kind === 'flexible') {
    const input = object(value, 'schedule', ['kind', 'startDate', 'duration']);
    if (typeof input.startDate !== 'string' || !isDate(input.startDate)) {
      fail(
        'schedule.startDate',
        'Must be a valid calendar date in YYYY-MM-DD format.',
      );
    }
    const duration = object(input.duration, 'schedule.duration', [
      'value',
      'unit',
    ]);
    const numericValue = duration.value;
    if (
      typeof numericValue !== 'number' ||
      !Number.isFinite(numericValue) ||
      numericValue <= 0
    ) {
      fail('schedule.duration.value', 'Must be a positive number.');
    }
    const unit = duration.unit;
    if (unit !== 'minute' && unit !== 'hour' && unit !== 'day') {
      fail('schedule.duration.unit', 'Must be minute, hour, or day.');
    }
    return {
      kind: 'flexible',
      startDate: input.startDate,
      duration: { value: numericValue, unit },
    };
  }
  if (schedule.kind === 'request') {
    object(value, 'schedule', ['kind']);
    return { kind: 'request' };
  }
  fail('schedule.kind', 'Must be appointment, flexible, or request.');
}

function parseLocation(value: unknown): BookingRequest['location'] {
  if (value === undefined) return undefined;
  const input = object(value, 'location', ['address', 'regionId', 'notes']);
  const address = requiredText(input.address, 'location.address', 500);
  const regionId = optionalText(input.regionId, 'location.regionId', 80);
  const notes = optionalText(input.notes, 'location.notes', 1000);
  return {
    address,
    ...(regionId ? { regionId } : {}),
    ...(notes ? { notes } : {}),
  };
}

function parseDetails(value: unknown): Record<string, string> | undefined {
  if (value === undefined) return undefined;
  const input = object(value, 'details', ['requestText']);
  const requestText = optionalText(
    input.requestText,
    'details.requestText',
    4000,
  );
  return requestText === undefined ? {} : { requestText };
}

function object(
  value: unknown,
  field: string,
  allowedKeys?: string[],
): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(field, 'Must be an object.');
  }
  const result = value as Record<string, unknown>;
  if (allowedKeys) {
    const unexpected = Object.keys(result).filter(
      (key) => !allowedKeys.includes(key),
    );
    if (unexpected.length) fail(field, `Unsupported field: ${unexpected[0]}.`);
  }
  return result;
}

function id(value: unknown, field: string): string {
  const candidate =
    typeof value === 'number' && Number.isSafeInteger(value)
      ? String(value)
      : value;
  if (typeof candidate !== 'string' || !/^[1-9]\d{0,18}$/u.test(candidate)) {
    fail(field, 'Must be a positive integer ID.');
  }
  return candidate;
}

function requiredText(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  const text = optionalText(value, field, maxLength);
  if (!text) fail(field, 'Must not be empty.');
  return text;
}

function optionalText(
  value: unknown,
  field: string,
  maxLength: number,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string' || value.length > maxLength) {
    fail(field, `Must be text no longer than ${maxLength} characters.`);
  }
  const text = value.trim();
  return text || undefined;
}

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function fail(field: string, message: string): never {
  throw new BadRequestException({
    code: 'BOOKING_VALIDATION_FAILED',
    message: 'One or more booking fields are invalid.',
    fieldErrors: [{ field, code: 'INVALID_FIELD', message }],
  });
}
