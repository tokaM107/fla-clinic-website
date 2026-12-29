import { BadRequestException } from '@nestjs/common';
import {
  assertScheduleMatchesMethod,
  durationInterval,
  parseBookingRequest,
} from './booking-request.js';

describe('booking request validation', () => {
  it('accepts a valid appointment request and preserves numeric IDs as strings', () => {
    const request = parseBookingRequest({
      serviceId: '9223372036854775807',
      horses: [{ horseId: 12, role: 'mare' }],
      schedule: { kind: 'appointment', slotId: '18' },
    });
    expect(request.serviceId).toBe('9223372036854775807');
    expect(request.horses).toEqual([{ horseId: '12', role: 'mare' }]);
    assertScheduleMatchesMethod(request, 'appointment');
  });

  it('rejects unknown fields instead of accepting client-controlled booking state', () => {
    expect(() =>
      parseBookingRequest({
        serviceId: '1',
        customerId: '2',
        status: 'confirmed',
        schedule: { kind: 'request' },
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects malformed calendar dates and non-positive flexible durations', () => {
    expect(() =>
      parseBookingRequest({
        serviceId: '1',
        schedule: {
          kind: 'flexible',
          startDate: '2030-02-30',
          duration: { value: 0, unit: 'day' },
        },
      }),
    ).toThrow(BadRequestException);
  });

  it('maps flexible duration to a parameter value without accepting free-form SQL units', () => {
    const request = parseBookingRequest({
      serviceId: '1',
      horses: [{ horseId: '4', role: 'other' }],
      schedule: {
        kind: 'flexible',
        startDate: '2030-02-28',
        duration: { value: 2, unit: 'day' },
      },
    });
    assertScheduleMatchesMethod(request, 'flexible');
    expect(durationInterval(request.schedule)).toBe('2 day');
    expect(() =>
      parseBookingRequest({
        serviceId: '1',
        schedule: {
          kind: 'flexible',
          startDate: '2030-02-28',
          duration: { value: 2, unit: 'days; DROP TABLE bookings' },
        },
      }),
    ).toThrow(BadRequestException);
  });

  it('requires location only for services configured to collect it', () => {
    const invalid = parseBookingRequest({
      serviceId: '1',
      schedule: { kind: 'request' },
    });
    expect(() => assertScheduleMatchesMethod(invalid, 'request')).toThrow(
      BadRequestException,
    );

    const valid = parseBookingRequest({
      serviceId: '1',
      horses: [{ horseId: '4', role: 'other' }],
      schedule: { kind: 'request' },
      location: { address: 'Fictional location' },
      details: { requestText: 'Fictional request details' },
    });
    expect(() => assertScheduleMatchesMethod(valid, 'request', true)).not.toThrow();
    const withoutLocation = { ...valid, location: undefined };
    expect(() => assertScheduleMatchesMethod(withoutLocation, 'request')).not.toThrow();
    expect(() => assertScheduleMatchesMethod(withoutLocation, 'request', true)).toThrow(BadRequestException);
  });

  it('allows the draft request form for breeding while requiring at least one horse', () => {
    const request = parseBookingRequest({
      serviceId: '1',
      horses: [{ horseId: '4', role: 'stallion' }],
      schedule: { kind: 'request' },
    });
    expect(() =>
      assertScheduleMatchesMethod(request, 'breeding'),
    ).not.toThrow();
  });
});
