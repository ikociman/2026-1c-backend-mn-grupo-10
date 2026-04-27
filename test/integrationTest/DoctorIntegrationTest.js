const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');

const app = require('../../src/app');
const DoctorRepository = require('../../src/dataBase/DoctorRepository');
const HeadquarterRepository = require('../../src/dataBase/HeadquarterRepository');
const Doctor = require('../../src/domain/Doctor');
const User = require('../../src/domain/User');
const Availability = require('../../src/domain/Availability');
const Procedure = require('../../src/domain/Procedure');

describe("Availability test", () => {

    let request;
    let doctorRepository;
    let headquarterRepository;
    let doctor1;
    let doctor2;
    let headquarter1;
    let headquarter2;

    beforeEach(() => {
        request = supertest(app);

        // Get fresh instances of repositories
        doctorRepository = DoctorRepository.instance();
        headquarterRepository = HeadquarterRepository.instance();

        // Get test doctors and headquarters from repositories
        doctor1 = doctorRepository.doctors[0];
        doctor2 = doctorRepository.doctors[1];
        headquarter1 = headquarterRepository.headquarters[0];
        headquarter2 = headquarterRepository.headquarters[1];

        // Reset doctors' availabilities to clean state
        const procedure = new Procedure("1", "CARD001", "Consulta Cardiología", 30, 500);
        const user = new User("1", "juan_perez", "password123");

        doctor1.availabilities = [new Availability("MONDAY", "09:00", "17:00", headquarter1), new Availability("MONDAY", "22:00", "23:00", headquarter1)];
        doctor2.availabilities = [new Availability("MONDAY", "09:00", "17:00", headquarter1), new Availability("MONDAY", "22:00", "23:00", headquarter1)];
    });

    describe("GET /doctors/:id", () => {
        test("should return doctor data", async () => {
            const response = await request.get("/doctors/1");
            expect(response.status).toBe(200);
            expect(response.body.id).toBe("1");
        });

        test("should return 404 if doctor not found", async () => {
            const response = await request.get("/doctors/999");
            expect(response.status).toBe(404);
        });
    })

    describe('POST /doctors/:doctorId/availabilities', () => {

        test('should post availability correctly', () => {
            const doctorId = doctor1.id;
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
            const doctorId = '99999';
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor1.id;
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
            const doctorId = doctor2.id;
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
            const doctorId = doctor2.id;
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
            const doctorId = doctor2.id;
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
