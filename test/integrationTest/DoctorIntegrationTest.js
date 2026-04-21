const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');

const app = require('../../src/app');

describe("Doctor test", () => {

    let request;

    beforeEach(() => {
        request = supertest(app);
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
    });
});