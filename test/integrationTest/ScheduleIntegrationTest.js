const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Schedule integration test', () => {
    let request;
    let drJuanId;
    let sanatorio123Id;
    let cardiologyProcedureCode;
    let missingProcedureCode;
    let patient1Id;
    let patient1UserId;
    let patient1Token;

    // 2099-12-14 is a Monday — Dr. Juan has MONDAY availability 09:00-17:00
    const mondayDate = '2099-12-14';

    const todayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        drJuanId = seeded.drJuanId;
        sanatorio123Id = seeded.sanatorio123Id;
        cardiologyProcedureCode = seeded.cardiologyProcedureCode;
        missingProcedureCode = seeded.missingProcedureCode;
        patient1Id = seeded.patient1Id;
        patient1UserId = seeded.patient1UserId;
        patient1Token = generateJwt({
            profileId: {
                _id: patient1Id,
                userId: patient1UserId
            },
            role: 'Patient'
        });
    });

    describe('GET /schedules/slots', () => {
        test('Should return 403 when auth token is missing', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}&date=${mondayDate}`)
                .expect(403);
            expect(res.body.message).toBe('Se requiere un token para acceder');
        });

        test('Should return 400 when procedureCode is missing', async () => {
            const res = await request
                .get(`/schedules/slots?date=${mondayDate}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 400 when date is missing', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 400 when date is today', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}&date=${todayDate()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return available slots for a valid Monday', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}&date=${mondayDate}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });

        test('Should filter slots by doctorId', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}&date=${mondayDate}&doctorId=${drJuanId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.every(s => s.doctor.id === drJuanId.toString())).toBe(true);
        });

        test('Should filter slots by headquarterId', async () => {
            const res = await request
                .get(`/schedules/slots?procedureCode=${cardiologyProcedureCode}&date=${mondayDate}&headquarterId=${sanatorio123Id}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        test('Should return 404 when procedure does not exist', async () => {
            await request
                .get(`/schedules/slots?procedureCode=${missingProcedureCode}&date=${mondayDate}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(404);
        });
    });
});
