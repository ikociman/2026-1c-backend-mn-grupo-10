const { describe, expect, test, beforeAll, beforeEach } = require('@jest/globals');
const mongoose = require('mongoose');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');
const NotificationsDAO = require('../../src/dataBase/model/NotificationsDAO');

describe('Appointment integration test', () => {
    let request;
    let drJuanId;
    let draMariaId;
    let reservedAppointmentId;
    let confirmedAppointmentId;
    let doneAppointmentId;
    let missingDoctorId;
    let missingAppointmentId;
    let juanUserId;
    let mariaUserId;
    let patient1Id;
    let patient2Id;
    let patient1UserId;
    let patient2UserId;
    let drJuanToken;
    let draMariaToken;
    let patient1Token;
    let patient2Token;
    let missingPatientId;
    let missingHeadquarterId;
    let sanatorio123Id;
    let sanatorio456Id;
    let cardiologyProcedureCode;
    let dermatologyProcedureCode;
    let orthopedicsProcedureCode;
    let neurologyProcedureCode;
    let missingProcedureCode;

    
    // seed for every describe ( per endpoint )
    beforeEach(async () => {
        const seeded = await seedIntegrationData();
        drJuanId = seeded.drJuanId;
        draMariaId = seeded.draMariaId;
        reservedAppointmentId = seeded.reservedAppointmentId;
        confirmedAppointmentId = seeded.confirmedAppointmentId;
        doneAppointmentId = seeded.doneAppointmentId;
        missingDoctorId = seeded.missingDoctorId;
        missingAppointmentId = seeded.missingAppointmentId;
        juanUserId = seeded.juanUserId;
        mariaUserId = seeded.mariaUserId;
        patient1Id = seeded.patient1Id;
        patient2Id = seeded.patient2Id;
        patient1UserId = seeded.patient1UserId;
        patient2UserId = seeded.patient2UserId;
        drJuanToken = generateJwt({
            profileId: {
                _id: drJuanId,
                userId: juanUserId
            },
            role: 'Doctor'
        });
        draMariaToken = generateJwt({
            profileId: {
                _id: draMariaId,
                userId: mariaUserId
            },
            role: 'Doctor'
        });
        patient1Token = generateJwt({
            profileId: {
                _id: patient1Id,
                userId: patient1UserId
            },
            role: 'Patient'
        });
        patient2Token = generateJwt({
            profileId: {
                _id: patient2Id,
                userId: patient2UserId
            },
            role: 'Patient'
        });
        missingPatientId = seeded.missingPatientId;
        missingHeadquarterId = seeded.missingHeadquarterId;
        sanatorio123Id = seeded.sanatorio123Id;
        sanatorio456Id = seeded.sanatorio456Id;
        cardiologyProcedureCode = seeded.cardiologyProcedureCode;
        dermatologyProcedureCode = seeded.dermatologyProcedureCode;
        orthopedicsProcedureCode = seeded.orthopedicsProcedureCode;
        neurologyProcedureCode = seeded.neurologyProcedureCode;
        missingProcedureCode = seeded.missingProcedureCode;
        request = supertest(app);
    });

    describe('GET /appointments', () => {
        test('Should return all appointments when no filters are provided', () => {
            return request.get('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(Array.isArray(res.body)).toBe(true);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.patient.id === patient1Id)).toBe(true);
                    expect(res.body.every(apt => apt.patient.document === '12345678')).toBe(true);
                });
        });

        test('Should filter appointments by procedureCode', () => {
            return request.get(`/appointments?procedureCode=${cardiologyProcedureCode}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBeGreaterThanOrEqual(1);
                    expect(res.body.every(apt => apt.procedure.code === cardiologyProcedureCode)).toBe(true);
                });
        });

        test('Should filter appointments by doctorId', () => {
            return request.get(`/appointments?doctorId=${drJuanId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.doctor.id === drJuanId.toString())).toBe(true);
                });
        });

        test('Should filter appointments by state', () => {
            return request.get('/appointments?state=RESERVED')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(1);
                    expect(res.body[0].state).toBe('RESERVED');
                });
        });

        test('Should filter appointments by patientId', () => {
            return request.get(`/appointments?patientId=${patient1Id}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBeGreaterThanOrEqual(1);
                    expect(res.body[0].patient.id).toBe(patient1Id);
                });
        });

        test('Should filter appointments by patient name search', () => {
            return request.get('/appointments?search=martin')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.patient.name === 'Martin Lopez')).toBe(true);
                });
        });

        test('Should filter appointments by patient document search', () => {
            return request.get('/appointments?search=12345678')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.patient.document === '12345678')).toBe(true);
                });
        });

        test('Should filter appointments by headquarterId', () => {
            return request.get(`/appointments?headquarterId=${sanatorio123Id}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.headquarter.id === sanatorio123Id)).toBe(true);
                });
        });

        test('Should sort appointments by dateHour desc', () => {
            return request.get('/appointments?sortDirection=desc')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(new Date(res.body[0].dateHour).getTime()).toBeGreaterThan(new Date(res.body[1].dateHour).getTime());
                });
        });

        test('Should paginate appointments', () => {
            return request.get('/appointments?page=2&pageSize=1')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(1);
                    expect(res.body[0].id).toBe(doneAppointmentId.toString());
                });
        });

        test('Should return 400 when date range is invalid', () => {
            return request.get('/appointments?startDate=2026-06-01T00:00:00Z&endDate=2026-05-01T00:00:00Z')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should return 400 when query state is invalid', () => {
            return request.get('/appointments?state=UNKNOWN_STATE')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should filter by valid date range', () => {
            return request.get('/appointments?startDate=2099-06-01T00:00:00Z&endDate=2099-06-30T00:00:00Z')
                .set('Authorization', `Bearer ${patient1Token}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(1);
                });
        });
    });

    describe('POST /appointments', () => {
        test('Should create appointment successfully  on a Monday', () => {
            // 2099-12-14 is a Monday and doctor 1 has MONDAY availability from 09:00 to 17:00

            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body).toHaveLength(1);
                    expect(res.body[0].id).toBeDefined();
                    expect(res.body[0].doctor.id).toBe(drJuanId.toString());
                    expect(res.body[0].patient.id).toBe(patient1Id);
                    expect(res.body[0].state).toBe('CONFIRMED');
                    expect(res.body[0].procedure.code).toBe(cardiologyProcedureCode);
                });
        });

        test('Should create multiple appointments sequentially', () => {
            const postData = [
                {
                    doctorId: drJuanId.toString(),
                    dateHour: '2099-12-14T10:00:00.000Z',
                    headquarterId: sanatorio123Id,
                    procedureCode: cardiologyProcedureCode
                },
                {
                    doctorId: drJuanId.toString(),
                    dateHour: '2099-12-14T11:00:00.000Z',
                    headquarterId: sanatorio123Id,
                    procedureCode: cardiologyProcedureCode
                }
            ];

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body).toHaveLength(2);
                    expect(res.body[0].dateHour).toBe('2099-12-14T10:00:00.000Z');
                    expect(res.body[1].dateHour).toBe('2099-12-14T11:00:00.000Z');
                    expect(res.body.every(appointment => appointment.patient.id === patient1Id)).toBe(true);
                });
        });

        test('Should return 400 when appointment body is invalid (missing required field)', () => {
            const postData = {
                doctorId: '1',
                patientId: patient1Id,
                // missing dateHour, headquarterId, procedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should return 400 when dateHour is invalid format', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14 10:00:00', // Invalid ISO format
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('Should return 404 when doctor does not exist', () => {
            const postData = {
                doctorId: missingDoctorId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should create appointment for authenticated patient even when body has another patientId', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: missingPatientId.toString(),
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body[0].patient.id).toBe(patient1Id);
                });
        });

        test('Should return 404 when procedure does not exist', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureCode: missingProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 404 when headquarter does not exist', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: missingHeadquarterId.toString(),
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 400 when doctor is not available at requested time and headquarter', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-15T10:00:00.000Z', // Tuesday - doctor 1 only has MONDAY availability
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Doctor is not available at the requested time and headquarter');
                });
        });

        test('Should return 400 when missing IDs in request', () => {
            const postData = {
                dateHour: '2099-12-14T10:00:00.000Z'
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('Should return 400 when creating appointment at overlapping time', () => {
            // First, create an appointment on Monday at 11:00
            const firstAppointment = {
                doctorId: drJuanId.toString(),
                patientId: patient2Id,
                dateHour: '2099-07-07T11:00:00.000Z', // Monday (2099-07-07), procedure 1 takes 30 min
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient2Token}`)
                .send([firstAppointment])
                .then(() => {
                    // Try to create another at overlapping time (11:10 still overlaps with 11:00-11:30)
                    const secondAppointment = {
                        doctorId: drJuanId.toString(),
                        patientId: patient1Id,
                        dateHour: '2099-07-07T11:10:00.000Z', // Same Monday, overlapping time
                        headquarterId: sanatorio123Id,
                        procedureCode: cardiologyProcedureCode
                    };
                    return request.post('/appointments')
                        .set('Authorization', `Bearer ${patient1Token}`)
                        .send([secondAppointment]);
                })
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Doctor is not available at the requested time and headquarter');
                });
        });

        test('Should send notification to doctor when appointment is created', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: patient1Id,
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureCode: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send([postData])
                .then(res => {
                    expect(res.status).toBe(201);
                    return NotificationsDAO.find({ receiverId: juanUserId }).lean();
                })
                .then(notifications => {
                    expect(notifications.length).toBeGreaterThan(0);
                    const appointmentNotification = notifications.find(n =>
                        n.message.includes('reserved an appointment') ||
                        n.message.includes('Consulta Cardiologia')
                    );
                    expect(appointmentNotification).toBeDefined();
                });
        });
    });
    
    describe('GET /appointments/:appointmentId', () => {
        test('Should return 200 and appointment data when exists', async () => {
            const res = await request
                .get(`/appointments/${reservedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);

            expect(res.body).toBeDefined();
            expect(res.body.id).toBe(reservedAppointmentId.toString());
        });

        test('Should return 404 if appointment does not exist', async () => {
            const res = await request
                .get(`/appointments/${missingAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(404);

            expect(res.body).toBeDefined();
            expect(res.body.status).toBe(404);
            expect(res.body.message).toContain("doesn't exist");
        });
    });

    describe('PATCH /appointments/:appointmentID', () => {
        test('Should patch appointment successfully', () => {
            const patchData = {
                state: 'CONFIRMED',
                reason: 'Confirmed appointment'
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.id).toBe(reservedAppointmentId.toString());
                    expect(res.body.state).toBe('CONFIRMED');
                });
        });

        test('Should return 400 when trying to patch appointment to CANCELED', () => {
            const patchData = {
                state: 'CANCELED',
                reason: 'Patient is not going to assist.'
            };

            return request.patch(`/appointments/${confirmedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${draMariaToken}`)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('You cannot update an appointment to CANCELED state, use the DELETE endpoint instead');
                });
        });

        test('Should return 400 when patch body has invalid state', () => {
            const patchData = {
                state: 'INVALID_STATE',
                reason: 'Some reason with minimum length'
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });


        test("Should return 404 when appointment doesn't exist", () => {
            const patchData = {
                state: 'CANCELED',
                reason: 'Patient is not going to assist.'
            };

            return request.patch(`/appointments/${missingAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(404);
                    expect(res.body.message).toBe(`Appointment doesn't exist with id ${missingAppointmentId.toString()}`);
                });
        });

        test('Should return 400 when trying to patch an appointment that already occurred', () => {
            const patchData = {
                state: 'DONE',
                reason: 'Outdated appointment'
            };

            return request.patch(`/appointments/${doneAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Cannot update an appointment already in DONE state');
                });
        });

        test('Should allow multiple state transitions', () => {
            const patchData = {
                state: 'CONFIRMED',
                reason: 'Patient confirmed attendance'
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ reason: 'Patient cannot attend the appointment' })
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.state).toBe('CONFIRMED');
                });
        });
    });

    describe('DELETE /appointments/:appointmentId', () => {
        test('Should delete appointment successfully when appointment is RESERVED', () => {
            return request.delete(`/appointments/${reservedAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ reason: 'Patient cannot attend the appointment' })
                .then(res => {
                    expect(res.status).toBe(204);
                    expect(res.body).toEqual({});
                });
        });

        test('Should return 409 when appointment is in DONE state', () => {
            return request.delete(`/appointments/${doneAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ reason: 'Patient cannot attend the appointment' })
                .then(res => {
                    expect(res.status).toBe(409);
                    expect(res.body.message).toBe('Cannot cancel appointment in DONE state');
                });
        });

        test('Should return 404 when appointment does not exist', () => {
            return request.delete(`/appointments/${missingAppointmentId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ reason: 'Patient cannot attend the appointment' })
                .then(res => {
                    expect(res.status).toBe(404);
                    expect(res.body.message).toContain("doesn't exist");
                });
        });
    });
});

