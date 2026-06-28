const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Patient integration test', () => {
    let request;
    let patient1Id;
    let patient2Id;
    let missingPatientId;
    let patient1Token;
    let patient2Token;

    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        patient1Id = seeded.patient1Id;
        patient2Id = seeded.patient2Id;
        missingPatientId = seeded.missingPatientId;
        patient1Token = generateJwt({
            profileId: {
                _id: patient1Id,
                userId: seeded.patient1UserId
            },
            role: 'Patient'
        });
        patient2Token = generateJwt({
            profileId: {
                _id: patient2Id,
                userId: seeded.patient2UserId
            },
            role: 'Patient'
        });
    });

    describe('GET /patient/:id', () => {
        test('Should return patient data when patient exists', async () => {
            const res = await request.get(`/patient/${patient1Id}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(res.body).toBeDefined();
            expect(res.body.id).toBe(patient1Id);
            expect(res.body.name).toBe('Martin Lopez');
            expect(res.body.document).toBe('12345678');
        });

        test('Should return second patient data', async () => {
            const res = await request.get(`/patient/${patient2Id}`)
                .set('Authorization', `Bearer ${patient2Token}`)
                .expect(200);
            expect(res.body.id).toBe(patient2Id);
            expect(res.body.name).toBe('Carlos Garcia');
        });

        test('Should return 404 when patient does not exist', async () => {
            const res = await request.get(`/patient/${missingPatientId.toString()}`)
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(404);
            expect(res.body.status).toBe(404);
        });
    });
});
