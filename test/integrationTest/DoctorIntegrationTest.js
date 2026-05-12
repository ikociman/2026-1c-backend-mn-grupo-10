const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const mongoose = require('mongoose');

const app = require('../../src/app');
const HeadquarterRepository = require('../../src/dataBase/HeadquarterRepository');
const DoctorDao = require('../../src/dataBase/model/DoctorDao');
const ProcedureDao = require('../../src/dataBase/model/ProcedureDAO');

describe("Availability test", () => {

    let request;
    let headquarterRepository;
    let drJuanId;
    let draMariaId;
    let missingDoctorId;
    let headquarter1;
    let headquarter2;
    let sanatorio123Id;
    let sanatorio456Id;
    let cardiologyProcedureCode;

    beforeEach(async () => {
        request = supertest(app);

        await Promise.all([
            DoctorDao.deleteMany({}),
            ProcedureDao.deleteMany({})
        ]);

        drJuanId = new mongoose.Types.ObjectId();
        draMariaId = new mongoose.Types.ObjectId();
        missingDoctorId = new mongoose.Types.ObjectId();

        cardiologyProcedureCode = 'CARD001';

        await ProcedureDao.insertMany([
            { code: cardiologyProcedureCode, name: 'Consulta Cardiologia', minutesDuration: 30, cost: 500 }
        ]);

        // Get fresh instances of repositories
        headquarterRepository = HeadquarterRepository.instance();

        // Get test doctors and headquarters from repositories
        headquarter1 = headquarterRepository.headquarters[0];
        headquarter2 = headquarterRepository.headquarters[1];
        sanatorio123Id = headquarter1.id;
        sanatorio456Id = headquarter2.id;

        await DoctorDao.insertMany([
            {
                _id: drJuanId,
                userId: '1',
                registration: 'MP-123456',
                name: 'Dr. Juan Perez',
                proceduresIds: [cardiologyProcedureCode],
                headquartersIds: [sanatorio123Id, sanatorio456Id],
                availabilities: [
                    { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                    { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
                ]
            },
            {
                _id: draMariaId,
                userId: '2',
                registration: 'MP-654321',
                name: 'Dra. Maria Gomez',
                proceduresIds: [cardiologyProcedureCode],
                headquartersIds: [sanatorio123Id],
                availabilities: [
                    { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                    { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
                ]
            }
        ]);
    });

    describe("GET /doctors/:id", () => {
        test("should return doctor data", async () => {
            const response = await request.get(`/doctors/${drJuanId.toString()}`);
            expect(response.status).toBe(200);
            console.log(response.body);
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
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'THURSDAY',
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
                .send(tuesdayAvailability)
                .then(() => {
                    return request.post(`/doctors/${doctorId}/availabilities`)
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
            const doctorId = drJuanId.toString();
            const availabilityData = {
                weekDay: 'FRIDAY',
                startTime: '17:00',
                endTime: '09:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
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
                .send(availabilityData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('should return 400 if invalid weekDay', () => {
            const doctorId = doctor1Id.toString();
            const availabilityData = {
                weekDay: 'INVALIDDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: headquarter1.id
            };

            return request.post(`/doctors/${doctorId}/availabilities`)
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
            const doctorId = draMariaId.toString();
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
            const doctorId = draMariaId.toString();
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
            const doctorId = draMariaId.toString();
            const weekDay = 'MONDAY';
            const startTime = '09:00';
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
            const doctorId = draMariaId.toString();
            const weekDay = 'MONDAY';
            const startTime = '22:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`).send()
                .then(res => {
                    expect(res.status).toBe(204);
                });
        });

        test("should return 404 if availability to delete does not exist", () => {
            const doctorId = draMariaId.toString();
            const weekDay = 'TUESDAY';
            const startTime = '09:00';

            return request.delete(`/doctors/${doctorId}/availabilities/${weekDay}/${startTime}`)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });
       
    });
});
