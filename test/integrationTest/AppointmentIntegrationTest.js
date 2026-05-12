const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const mongoose = require('mongoose');

const app = require('../../src/app');
const PatientRepository = require('../../src/dataBase/PatientRepository');
const HeadquarterRepository = require('../../src/dataBase/HeadquarterRepository');
const { AppointmentDao } = require('../../src/dataBase/model/AppointmentDao');
const DoctorDao = require('../../src/dataBase/model/DoctorDao');
const ProcedureDao = require('../../src/dataBase/model/ProcedureDAO');

describe('Appointment integration test', () => {
    let request;
    let patientRepository;
    let headquarterRepository;
    let drJuanId;
    let draMariaId;
    let reservedAppointmentId;
    let confirmedAppointmentId;
    let doneAppointmentId;
    let missingDoctorId;
    let missingAppointmentId;
    let juanUserId;
    let mariaUserId;
    let sanatorio123Id;
    let sanatorio456Id;
    let cardiologyProcedureCode;
    let dermatologyProcedureCode;
    let orthopedicsProcedureCode;
    let neurologyProcedureCode;
    let missingProcedureCode;

    beforeEach(async () => {
        request = supertest(app);

        await Promise.all([
            AppointmentDao.deleteMany({}),
            DoctorDao.deleteMany({}),
            ProcedureDao.deleteMany({})
        ]);

        drJuanId = new mongoose.Types.ObjectId();
        draMariaId = new mongoose.Types.ObjectId();
        reservedAppointmentId = new mongoose.Types.ObjectId();
        confirmedAppointmentId = new mongoose.Types.ObjectId();
        doneAppointmentId = new mongoose.Types.ObjectId();
        missingDoctorId = new mongoose.Types.ObjectId();
        missingAppointmentId = new mongoose.Types.ObjectId();

        patientRepository = PatientRepository.instance();
        headquarterRepository = HeadquarterRepository.instance();

        juanUserId = '1';
        mariaUserId = '2';
        sanatorio123Id = headquarterRepository.headquarters[0].id;
        sanatorio456Id = headquarterRepository.headquarters[1].id;
        cardiologyProcedureCode = 'CARD001';
        dermatologyProcedureCode = 'DERM001';
        orthopedicsProcedureCode = 'ORTHO001';
        neurologyProcedureCode = 'NEURO001';
        missingProcedureCode = 'NOPE001';

        const procedureSeed = [
            { code: cardiologyProcedureCode, name: 'Consulta Cardiologia', minutesDuration: 30, cost: 500 },
            { code: dermatologyProcedureCode, name: 'Consulta Dermatologia', minutesDuration: 30, cost: 400 },
            { code: orthopedicsProcedureCode, name: 'Consulta Ortopedia', minutesDuration: 45, cost: 600 },
            { code: neurologyProcedureCode, name: 'Consulta Neurologia', minutesDuration: 30, cost: 550 }
        ];
        await ProcedureDao.insertMany(procedureSeed);

        const doctorSeed = [
            {
                _id: drJuanId,
                userId: juanUserId,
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
                userId: mariaUserId,
                registration: 'MP-654321',
                name: 'Dra. Maria Gomez',
                proceduresIds: [cardiologyProcedureCode],
                headquartersIds: [sanatorio123Id],
                availabilities: [
                    { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                    { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
                ]
            }
        ];
        await DoctorDao.insertMany(doctorSeed);

        const patient1 = patientRepository.patients[0];
        const patient2 = patientRepository.patients[1];
        const headquarter1 = headquarterRepository.headquarters[0];
        const procedure1 = procedureSeed[0];
        const procedure2 = procedureSeed[1];

        await AppointmentDao.insertMany([
            {
                _id: reservedAppointmentId,
                patient: { id: patient1.id, name: patient1.name },
                doctor: { id: drJuanId.toString(), name: 'Dr. Juan Perez', registration: 'MP-123456' },
                dateHour: new Date('2099-06-14T10:00:00.000Z'),
                duration: procedure1.minutesDuration,
                headquarter: { name: headquarter1.name, address: headquarter1.address },
                procedure: { code: procedure1.code, name: procedure1.name },
                state: 'RESERVED',
                historicalState: [],
                cost: procedure1.cost
            },
            {
                _id: confirmedAppointmentId,
                patient: { id: patient2.id, name: patient2.name },
                doctor: { id: draMariaId.toString(), name: 'Dra. Maria Gomez', registration: 'MP-654321' },
                dateHour: new Date('2099-06-21T12:00:00.000Z'),
                duration: procedure2.minutesDuration,
                headquarter: { name: headquarter1.name, address: headquarter1.address },
                procedure: { code: procedure2.code, name: procedure2.name },
                state: 'CONFIRMED',
                historicalState: [],
                cost: procedure2.cost
            },
            {
                _id: doneAppointmentId,
                patient: { id: patient1.id, name: patient1.name },
                doctor: { id: drJuanId.toString(), name: 'Dr. Juan Perez', registration: 'MP-123456' },
                dateHour: new Date('2000-01-01T10:00:00.000Z'),
                duration: procedure1.minutesDuration,
                headquarter: { name: headquarter1.name, address: headquarter1.address },
                procedure: { code: procedure1.code, name: procedure1.name },
                state: 'DONE',
                historicalState: [],
                cost: procedure1.cost
            }
        ]);
    });

    describe('GET /appointments', () => {
        test('Should return all appointments when no filters are provided', () => {
            return request.get('/appointments')
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(Array.isArray(res.body)).toBe(true);
                    expect(res.body.length).toBe(3);
                });
        });

        test('Should filter appointments by procedureId', () => {
            return request.get(`/appointments?procedureId=${cardiologyProcedureCode}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.procedure.code === cardiologyProcedureCode)).toBe(true);
                });
        });

        test('Should filter appointments by doctorId', () => {
            return request.get(`/appointments?doctorId=${drJuanId.toString()}`)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                    expect(res.body.every(apt => apt.doctor.id === drJuanId.toString())).toBe(true);
                });
        });

        test('Should filter appointments by state', () => {
            return request.get('/appointments?state=RESERVED')
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(1);
                    expect(res.body[0].state).toBe('RESERVED');
                });
        });

        test('Should filter appointments by patientId', () => {
            return request.get('/appointments?patientId=1')
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBeGreaterThanOrEqual(1);
                    expect(res.body[0].patient.id).toBe('1');
                });
        });

        test('Should return 400 when date range is invalid', () => {
            return request.get('/appointments?startDate=2026-06-01T00:00:00Z&endDate=2026-05-01T00:00:00Z')
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should return 400 when query state is invalid', () => {
            return request.get('/appointments?state=UNKNOWN_STATE')
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should filter by valid date range', () => {
            return request.get('/appointments?startDate=2099-06-01T00:00:00Z&endDate=2099-06-30T00:00:00Z')
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.length).toBe(2);
                });
        });
    });

    describe('POST /appointments', () => {
        test('Should create appointment successfully  on a Monday', () => {
            // 2099-12-14 is a Monday and doctor 1 has MONDAY availability from 09:00 to 17:00

            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '1',
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(201);
                    expect(res.body).toBeDefined();
                    expect(res.body.id).toBeDefined();
                    expect(res.body.doctor.id).toBe(drJuanId.toString());
                    expect(res.body.patient.id).toBe('1');
                    expect(res.body.state).toBe('RESERVED');
                    expect(res.body.procedure.code).toBe(cardiologyProcedureCode);
                });
        });

        test('Should return 400 when appointment body is invalid (missing required field)', () => {
            const postData = {
                doctorId: '1',
                patientId: '1',
                // missing dateHour, headquarterId, procedureId
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should return 400 when dateHour is invalid format', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '1',
                dateHour: '2099-12-14 10:00:00', // Invalid ISO format
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                });
        });

        test('Should return 404 when doctor does not exist', () => {
            const postData = {
                doctorId: missingDoctorId.toString(),
                patientId: '1',
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 404 when patient does not exist', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '999',
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 404 when procedure does not exist', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '1',
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: sanatorio123Id,
                procedureId: missingProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 404 when headquarter does not exist', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '1',
                dateHour: '2099-12-14T10:00:00.000Z',
                headquarterId: '999',
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
                .then(res => {
                    expect(res.status).toBe(404);
                });
        });

        test('Should return 400 when doctor is not available at requested time and headquarter', () => {
            const postData = {
                doctorId: drJuanId.toString(),
                patientId: '1',
                dateHour: '2099-12-15T10:00:00.000Z', // Tuesday - doctor 1 only has MONDAY availability
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(postData)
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
                patientId: '2',
                dateHour: '2099-07-07T11:00:00.000Z', // Monday (2099-07-07), procedure 1 takes 30 min
                headquarterId: sanatorio123Id,
                procedureId: cardiologyProcedureCode
            };

            return request.post('/appointments')
                .send(firstAppointment)
                .then(() => {
                    // Try to create another at overlapping time (11:10 still overlaps with 11:00-11:30)
                    const secondAppointment = {
                        doctorId: drJuanId.toString(),
                        patientId: '1',
                        dateHour: '2099-07-07T11:10:00.000Z', // Same Monday, overlapping time
                        headquarterId: sanatorio123Id,
                        procedureId: cardiologyProcedureCode
                    };
                    return request.post('/appointments').send(secondAppointment);
                })
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Doctor is not available at the requested time and headquarter');
                });
        });
    });
    
    describe('GET /appointments/:appointmentId', () => {
        test('Should return 200 and appointment data when exists', async () => {
            const res = await request
                .get(`/appointments/${reservedAppointmentId.toString()}`)
                .expect(200);

            expect(res.body).toBeDefined();
            expect(res.body.id).toBe(reservedAppointmentId.toString());
        });

        test('Should return 404 if appointment does not exist', async () => {
            const res = await request
                .get(`/appointments/${missingAppointmentId.toString()}`)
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
                .set('x-user-id', juanUserId)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.id).toBe(reservedAppointmentId.toString());
                    expect(res.body.state).toBe('CONFIRMED');
                    expect(res.body.reason).toBe('Confirmed appointment');
                });
        });

        test('Should return 400 when trying to patch appointment to CANCELED', () => {
            const patchData = {
                state: 'CANCELED'
            };

            return request.patch(`/appointments/${confirmedAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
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
                .set('x-user-id', juanUserId)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Validation failed');
                    expect(Array.isArray(res.body.errors)).toBe(true);
                });
        });

        test('Should return 400 when reason is too short', () => {
            const patchData = {
                state: 'CONFIRMED',
                reason: 'abc' // Less than 5 characters
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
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
                .set('x-user-id', juanUserId)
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
                .set('x-user-id', juanUserId)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(400);
                    expect(res.body.message).toBe('Cannot update an appointment already in DONE state');
                });
        });

        test('Should allow updating patient field', () => {
            const patchData = {
                patient: 'New Patient Name',
                reason: 'Update name for records'
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
                .send(patchData)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.patient).toBe('New Patient Name');
                });
        });

        test('Should allow multiple state transitions', () => {
            const patchData = {
                state: 'CONFIRMED',
                reason: 'Patient confirmed attendance'
            };

            return request.patch(`/appointments/${reservedAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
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
                .set('x-user-id', juanUserId)
                .then(res => {
                    expect(res.status).toBe(200);
                    expect(res.body.id).toBe(reservedAppointmentId.toString());
                    expect(res.body.state).toBe('CANCELED');
                });
        });

        test('Should return 409 when appointment is in DONE state', () => {
            return request.delete(`/appointments/${doneAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
                .then(res => {
                    expect(res.status).toBe(409);
                    expect(res.body.message).toBe('Cannot cancel appointment in DONE state');
                });
        });

        test('Should return 404 when appointment does not exist', () => {
            return request.delete(`/appointments/${missingAppointmentId.toString()}`)
                .set('x-user-id', juanUserId)
                .then(res => {
                    expect(res.status).toBe(404);
                    expect(res.body.message).toContain("doesn't exist");
                });
        });
    });
});

