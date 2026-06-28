const { describe, expect, test, beforeAll, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe("Availability test", () => {

    let request;
    let drJuanId;
    let draMariaId;
    let missingDoctorId;
    let missingHeadquarterId;
    let drJuanToken;
    let draMariaToken;
    let missingDoctorToken;
    let headquarter1;
    let headquarter2;
    let sanatorio123Id;
    let sanatorio456Id;
    let cardiologyProcedureCode;

    // seed for every describe ( per endpoint )
    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        drJuanId = seeded.drJuanId;
        draMariaId = seeded.draMariaId;
        missingDoctorId = seeded.missingDoctorId;
        missingHeadquarterId = seeded.missingHeadquarterId;
        drJuanToken = generateJwt({
            profileId: {
                _id: drJuanId,
                userId: seeded.juanUserId
            },
            role: 'Doctor'
        });
        draMariaToken = generateJwt({
            profileId: {
                _id: draMariaId,
                userId: seeded.mariaUserId
            },
            role: 'Doctor'
        });
        missingDoctorToken = generateJwt({
            profileId: {
                _id: missingDoctorId,
                userId: 'missing-doctor-user'
            },
            role: 'Doctor'
        });
        headquarter1 = seeded.headquarter1;
        headquarter2 = seeded.headquarter2;
        sanatorio123Id = seeded.sanatorio123Id;
        sanatorio456Id = seeded.sanatorio456Id;
        cardiologyProcedureCode = seeded.cardiologyProcedureCode;
    });

    describe("GET /doctors/:id", () => {
        test("should return doctor data", async () => {
            const response = await request.get(`/doctors/${drJuanId.toString()}`);
            expect(response.status).toBe(200);
            expect(response.body.id).toBe(drJuanId.toString());
        });

        test("should return 404 if doctor not found", async () => {
            const response = await request.get(`/doctors/${missingDoctorId.toString()}`);
            expect(response.status).toBe(404);
        });
    })

    describe('POST /doctors/:doctorId/availabilities', () => {

        test('should post availability correctly', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body.message).toBe('availability successfully created');
                });
        });

        test('should return 404 if doctor does not exist', () => {
            const doctorId = missingDoctorId.toString();
            const availabilityData = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${missingDoctorToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('should return 409 if availabilities overlap ', () => {
            const doctorId = drJuanId.toString();
            const headquarterId = headquarter1.id;
            const firstAvailability = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarterId
            };
            const overlappingAvailability = {
                weekDay: 'TUESDAY',
                startTime: '14:00',
                endTime: '18:00',
                headquarterId: headquarterId
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
                        .send(overlappingAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should not allow same time slot in different headquarters', () => {
            const doctorId = drJuanId.toString();
            const firstAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };
            const secondAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter2.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
                        .send(secondAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should return 404 if headquarter does not exist', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'THURSDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: missingHeadquarterId.toString()
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {                    
                    expect(res.status).toBe(404);
                });
        });

        test('should allow same time slot on different weekdays', () => {
            const doctorId = drJuanId.toString();
            const tuesdayAvailability = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };
            const wednesdayAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(tuesdayAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
                        .send(wednesdayAvailability)
                        .then(res => {
                            expect(res.status).toBe(201);
                            expect(res.body.message).toBe('availability successfully created');
                        });
                });
        });

        test('should allow adjacent time slots on same weekday', () => {
            const doctorId = drJuanId.toString();
            const morningAvailability = {
                weekDay: 'THURSDAY',
                startTime: '09:00',
                endTime: '12:00',
                headquarterId: headquarter1.id
            };
            const afternoonAvailability = {
                weekDay: 'THURSDAY',
                startTime: '12:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(morningAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
                        .send(afternoonAvailability)
                        .then(res => {
                            expect(res.status).toBe(201);
                            expect(res.body.message).toBe('availability successfully created');
                        });
                });
        });

        test('should return 400 if startTime is after endTime', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'FRIDAY',
                startTime: '17:00',
                endTime: '09:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field weekDay', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field startTime', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'FRIDAY',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field endTime', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'SATURDAY',
                startTime: '09:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if missing required field headquarterId', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'SUNDAY',
                startTime: '09:00',
                endTime: '17:00'
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if invalid weekDay', () => {
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'INVALIDDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 409 if partial overlap at beginning', () => {
            const doctorId = drJuanId.toString();
            const firstAvailability = {
                weekDay: 'TUESDAY',
                startTime: '10:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };
            const overlappingAvailability = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '12:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
                        .send(overlappingAvailability)
                        .then(res => {
                            expect(res.status).toBe(409);
                            expect(res.body.message).toBe('Availability overlaps with existing doctor availability');
                        });
                });
        });

        test('should return 409 if one availability completely contains another', () => {
            const doctorId = drJuanId.toString();
            const firstAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '09:00',
                endTime: '18:00',
                headquarterId: headquarter1.id
            };
            const containedAvailability = {
                weekDay: 'WEDNESDAY',
                startTime: '11:00',
                endTime: '15:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
                .set('Authorization', `Bearer ${drJuanToken}`)
                .send(firstAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
                        .set('Authorization', `Bearer ${drJuanToken}`)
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
            const doctorId = draMariaId.toString();
            const weekDay = 'MONDAY';
            const startTime = '09:00';
            const patchRequest = {
                startTime: "09:01",
                endTime: "16:59",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(200);
                });
        });

        test("should return 404 if availability to patch does not exist", () => {
            const doctorId = draMariaId.toString();
            const weekDay = 'TUESDAY';
            const startTime = '09:00';
            const patchRequest = {
                startTime: "09:01",
                endTime: "16:59",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test("should return 409 if modified availability overlaps with existing availability", () => {
            const doctorId = draMariaId.toString();
            const weekDay = 'MONDAY';
            const startTime = '09:00';
            const patchRequest = {
                endTime: "23:00",
            }

            return request.patch(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .send(patchRequest)
                .then(res => {
                    expect(res.status).toBe(409);
                    expect(res.body.message).toBe('Availability overlaps with existing doctor availability in the same day');
                });
        });

       
    });

    describe("DELETE /doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime", () => {

        test("should delete availability correctly", () => {
            const doctorId = draMariaId.toString();
            const weekDay = 'MONDAY';
            const startTime = '22:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .send()
                .then(res => {
                    expect(res.status).toBe(204);
                });
        });

        test("should return 404 if availability to delete does not exist", () => {
            const doctorId = draMariaId.toString();
            const weekDay = 'TUESDAY';
            const startTime = '09:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });
       
    });
});
