const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');

const app = require('../../src/app');

describe("Availability test", () => {

    let request;

    beforeEach(() => {
        request = supertest(app);
    });

    describe('POST /doctors/:doctorId/availabilities', () => {

        test('should post availability correctly', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body.message).toBe('availability successfully created');
                });
        });

        test('should return 404 if doctor does not exist', () => {
            const doctorId = '99999';
            const availabilityData = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('should return 409 if availabilities overlap ', () => {
            const doctorId = '1';
            const headquarterId = '1';
            const firstAvailability = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarterId
            };
            const overlappingAvailability = {
                weekDay: 'MONDAY',
                startTime: '14:00',
                endTime: '18:00',
                headquarterId: headquarterId
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(overlappingAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should not allow same time slot in different headquarters', () => {
            const doctorId = '1';
            const firstAvailability = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };
            const secondAvailability = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '2'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(secondAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should return 404 if headquarter does not exist', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '99999'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('should allow same time slot on different weekdays', () => {
            const doctorId = '1';
            const mondayAvailability = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };
            const tuesdayAvailability = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(mondayAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(tuesdayAvailability)
                        .then(res => {
                            expect(res.status).toBe(201);
                            expect(res.body.message).toBe('availability successfully created');
                        });
                });
        });

        test('should allow adjacent time slots on same weekday', () => {
            const doctorId = '1';
            const morningAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '09:00',
                endTime: '12:00',
                headquarterId: '1'
            };
            const afternoonAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '12:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(morningAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(afternoonAvailability)
                        .then(res => {
                            expect(res.status).toBe(201);
                            expect(res.body.message).toBe('availability successfully created');
                        });
                });
        });

        test('should return 400 if startTime is after endTime', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'THURSDAY',
                startTime: '17:00',
                endTime: '09:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field weekDay', () => {
            const doctorId = '1';
            const availabilityData = {
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field startTime', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'FRIDAY',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field endTime', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'SATURDAY',
                startTime: '09:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field headquarterId', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'SUNDAY',
                startTime: '09:00',
                endTime: '17:00'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if invalid weekDay', () => {
            const doctorId = '1';
            const availabilityData = {
                weekDay: 'INVALIDDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 409 if partial overlap at beginning', () => {
            const doctorId = '1';
            const firstAvailability = {
                weekDay: 'MONDAY',
                startTime: '10:00',
                endTime: '17:00',
                headquarterId: '1'
            };
            const overlappingAvailability = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '12:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(overlappingAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should return 409 if one availability completely contains another', () => {
            const doctorId = '1';
            const firstAvailability = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '18:00',
                headquarterId: '1'
            };
            const containedAvailability = {
                weekDay: 'TUESDAY',
                startTime: '11:00',
                endTime: '15:00',
                headquarterId: '1'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .send(containedAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });
    });

    describe("PATCH /doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime", () => {

        test("should patch availability correctly", () => {
            const doctorId = '2';
            const weekDay = 'MONDAY';
            const startTime = '09:00';
            const patchRequest = {
                startTime: "09:01",
                endTime: "16:59",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(200);
                });
        });

        test("should return 404 if availability to patch does not exist", () => {
            const doctorId = '2';
            const weekDay = 'TUESDAY';
            const startTime = '09:00';
            const patchRequest = {
                startTime: "09:01",
                endTime: "16:59",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test("should return 409 if modified availability overlaps with existing availability", () => {
            const doctorId = '2';
            const weekDay = 'MONDAY';
            const startTime = '09:01';
            const patchRequest = {
                endTime: "23:00",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(409);
                    expect(res.body.message).toBe('Availability overlaps with existing doctor availability in the same day');
                });
        });

       
    });

    describe("DELETE /doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime", () => {

        test("should delete availability correctly", () => {
            const doctorId = '2';
            const weekDay = 'MONDAY';
            const startTime = '22:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`).send()
                .then(res => {
                    expect(res.status).toBe(204);
                });
        });

        test("should return 404 if availability to delete does not exist", () => {
            const doctorId = '2';
            const weekDay = 'TUESDAY';
            const startTime = '09:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });
       
    });
});
