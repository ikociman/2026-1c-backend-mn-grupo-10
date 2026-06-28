const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Procedure integration test', () => {
    let request;
    let cardiologyProcedureCode;
    let dermatologyProcedureCode;
    let missingProcedureCode;
    let doctorToken;

    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        cardiologyProcedureCode = seeded.cardiologyProcedureCode;
        dermatologyProcedureCode = seeded.dermatologyProcedureCode;
        missingProcedureCode = seeded.missingProcedureCode;
        doctorToken = generateJwt({
            profileId: {
                _id: seeded.drJuanId,
                userId: seeded.juanUserId
            },
            role: 'Doctor'
        });
    });

    describe('GET /procedures', () => {
        test('Should return all procedures', async () => {
            const res = await request.get('/procedures').expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(4);
        });

        test('Should filter by code', async () => {
            const res = await request.get(`/procedures?code=${cardiologyProcedureCode}`).expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.every(p => p.code === cardiologyProcedureCode)).toBe(true);
        });

        test('Should filter by name', async () => {
            const res = await request.get('/procedures?name=Cardiologia').expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThanOrEqual(1);
        });
    });

    describe('GET /procedures/:code', () => {
        test('Should return procedure when it exists', async () => {
            const res = await request.get(`/procedures/${cardiologyProcedureCode}`).expect(200);
            expect(res.body.code).toBe(cardiologyProcedureCode);
            expect(res.body.name).toBe('Consulta Cardiologia');
            expect(res.body.imageUrl).toBeDefined();
        });

        test('Should return 404 when procedure does not exist', async () => {
            const res = await request.get(`/procedures/${missingProcedureCode}`).expect(404);
            expect(res.body.status).toBe(404);
        });
    });

    describe('POST /procedures', () => {
        test('Should create a new procedure', async () => {
            const body = {
                code: 'NEW001',
                name: 'Consulta Nueva',
                minutesDuration: 30,
                cost: 300,
                imageUrl: 'https://example.com/new.jpg',
                description: 'Una nueva especialidad'
            };
            const res = await request.post('/procedures')
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(201);
            expect(res.body.code).toBe('NEW001');
            expect(res.body.imageUrl).toBe('https://example.com/new.jpg');
        });

        test('Should return 400 when required fields are missing', async () => {
            const body = { name: 'Sin código ni duración' };
            const res = await request.post('/procedures')
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
            expect(Array.isArray(res.body.errors)).toBe(true);
        });

        test('Should return 400 when imageUrl is not a valid URL', async () => {
            const body = {
                code: 'BAD001',
                name: 'Consulta Mala',
                minutesDuration: 30,
                cost: 100,
                imageUrl: 'not-a-url'
            };
            const res = await request.post('/procedures')
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 409 when procedure code already exists', async () => {
            const body = {
                code: cardiologyProcedureCode,
                name: 'Duplicado',
                minutesDuration: 30,
                cost: 100,
                imageUrl: 'https://example.com/dup.jpg'
            };
            const res = await request.post('/procedures')
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(409);
            expect(res.body.status).toBe(409);
        });
    });

    describe('PATCH /procedures/:code', () => {
        test('Should update a procedure', async () => {
            const body = { name: 'Cardiologia Actualizada', cost: 600 };
            const res = await request.patch(`/procedures/${cardiologyProcedureCode}`)
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(200);
            expect(res.body.name).toBe('Cardiologia Actualizada');
            expect(res.body.cost).toBe(600);
        });

        test('Should return 404 when procedure does not exist', async () => {
            const body = { name: 'No existe' };
            await request.patch(`/procedures/${missingProcedureCode}`)
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(404);
        });

        test('Should return 400 when imageUrl is invalid', async () => {
            const body = { imageUrl: 'no-es-url' };
            const res = await request.patch(`/procedures/${cardiologyProcedureCode}`)
                .set('Authorization', `Bearer ${doctorToken}`)
                .send(body)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });
    });

    describe('DELETE /procedures/:code', () => {
        test('Should delete a procedure', async () => {
            await request.delete(`/procedures/${dermatologyProcedureCode}`)
                .set('Authorization', `Bearer ${doctorToken}`)
                .expect(204);
        });

        test('Should return 404 when procedure does not exist', async () => {
            await request.delete(`/procedures/${missingProcedureCode}`)
                .set('Authorization', `Bearer ${doctorToken}`)
                .expect(404);
        });
    });
});
