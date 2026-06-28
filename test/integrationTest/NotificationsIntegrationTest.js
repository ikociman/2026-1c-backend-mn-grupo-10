const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { generateJwt } = require('../../src/utils/jwtUtils');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Notifications integration test', () => {
    let request;
    let patient1Id;
    let patient1UserId;
    let patient1Token;
    let userWithoutNotificationsToken;
    let notif1Id;
    let notif2Id;

    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        patient1Id = seeded.patient1Id;
        patient1UserId = seeded.patient1UserId;
        patient1Token = generateJwt({
            profileId: {
                _id: patient1Id,
                userId: patient1UserId
            },
            role: 'Patient'
        });
        userWithoutNotificationsToken = generateJwt({
            profileId: {
                _id: 'user-without-notifications-profile',
                userId: 'user-without-notifications'
            },
            role: 'Patient'
        });
        notif1Id = seeded.notif1Id;
        notif2Id = seeded.notif2Id;
    });

    describe('GET /notifications', () => {
        test('Should return 403 when auth token is missing', async () => {
            const res = await request.get('/notifications').expect(403);
            expect(res.body.message).toBe('Se requiere un token para acceder');
        });

        test('Should return all notifications for a user', async () => {
            const res = await request
                .get('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(2);
            expect(res.body.every(n => n.receiverId === patient1UserId)).toBe(true);
        });

        test('Should filter notifications by state UNREAD', async () => {
            const res = await request
                .get('/notifications?state=UNREAD')
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(1);
            expect(res.body[0].state).toBe('UNREAD');
        });

        test('Should filter notifications by state READ', async () => {
            const res = await request
                .get('/notifications?state=READ')
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(1);
            expect(res.body[0].state).toBe('READ');
        });

        test('Should return 400 when state is invalid', async () => {
            const res = await request
                .get('/notifications?state=INVALID')
                .set('Authorization', `Bearer ${patient1Token}`)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return empty array for user with no notifications', async () => {
            const res = await request
                .get('/notifications')
                .set('Authorization', `Bearer ${userWithoutNotificationsToken}`)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(0);
        });
    });

    describe('PATCH /notifications', () => {
        test('Should mark a notification as READ', async () => {
            const res = await request
                .patch('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ ids: [notif1Id.toString()], state: 'READ' })
                .expect(200);
            expect(res.body.success).toBe(true);
            expect(res.body.updatedCount).toBe(1);
        });

        test('Should mark a notification as UNREAD', async () => {
            const res = await request
                .patch('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ ids: [notif2Id.toString()], state: 'UNREAD' })
                .expect(200);
            expect(res.body.success).toBe(true);
            expect(res.body.updatedCount).toBe(1);
        });

        test('Should return 400 when state is invalid', async () => {
            const res = await request
                .patch('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ ids: [notif1Id.toString()], state: 'INVALID_STATE' })
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 400 when body is empty', async () => {
            const res = await request
                .patch('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({})
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 404 when notification does not exist', async () => {
            const fakeId = '000000000000000000000000';
            await request
                .patch('/notifications')
                .set('Authorization', `Bearer ${patient1Token}`)
                .send({ ids: [fakeId], state: 'READ' })
                .expect(404);
        });
    });
});
