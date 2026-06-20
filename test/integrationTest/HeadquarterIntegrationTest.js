const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Headquarter integration test', () => {
    let request;

    beforeEach(async () => {
        request = supertest(app);
        await seedIntegrationData();
    });

    describe('GET /headquarters', () => {
        test('Should return all headquarters', async () => {
            const res = await request.get('/headquarters').expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(2);
        });

        test('Should return headquarters with required fields', async () => {
            const res = await request.get('/headquarters').expect(200);
            const hq = res.body[0];
            expect(hq.id).toBeDefined();
            expect(hq.name).toBeDefined();
            expect(hq.address).toBeDefined();
        });

        test('Should include seeded headquarters by name', async () => {
            const res = await request.get('/headquarters').expect(200);
            const names = res.body.map(h => h.name);
            expect(names).toContain('Sanatorio 123');
            expect(names).toContain('Sanatorio 456');
        });
    });
});
