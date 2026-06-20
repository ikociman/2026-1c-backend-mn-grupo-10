const { describe, expect, test, beforeEach } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../../src/app');
const { seedIntegrationData } = require('../seed/integrationSeed');

describe('Notifications integration test', () => {
    let request;
    let patient1UserId;
    let notif1Id;
    let notif2Id;

    beforeEach(async () => {
        request = supertest(app);
        const seeded = await seedIntegrationData();
        patient1UserId = seeded.patient1UserId;
        notif1Id = seeded.notif1Id;
        notif2Id = seeded.notif2Id;
    });

    describe('GET /notifications', () => {
        test('Should return 400 when x-user-id header is missing', async () => {
            const res = await request.get('/notifications').expect(400);
            expect(res.body.message).toBe('x-user-id header is required');
        });

        test('Should return all notifications for a user', async () => {
            const res = await request
                .get('/notifications')
                .set('x-user-id', patient1UserId)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(2);
            expect(res.body.every(n => n.receiverId === patient1UserId)).toBe(true);
        });

        test('Should filter notifications by state UNREAD', async () => {
            const res = await request
                .get('/notifications?state=UNREAD')
                .set('x-user-id', patient1UserId)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(1);
            expect(res.body[0].state).toBe('UNREAD');
        });

        test('Should filter notifications by state READ', async () => {
            const res = await request
                .get('/notifications?state=READ')
                .set('x-user-id', patient1UserId)
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(1);
            expect(res.body[0].state).toBe('READ');
        });

        test('Should return 400 when state is invalid', async () => {
            const res = await request
                .get('/notifications?state=INVALID')
                .set('x-user-id', patient1UserId)
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return empty array for user with no notifications', async () => {
            const res = await request
                .get('/notifications')
                .set('x-user-id', 'user-without-notifications')
                .expect(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBe(0);
        });
    });

    describe('PATCH /notifications/:notificationId', () => {
        test('Should mark a notification as READ', async () => {
            const res = await request
                .patch(`/notifications/${notif1Id.toString()}`)
                .send({ state: 'READ' })
                .expect(200);
            expect(res.body.state).toBe('READ');
            expect(res.body.id).toBe(notif1Id.toString());
        });

        test('Should mark a notification as UNREAD', async () => {
            const res = await request
                .patch(`/notifications/${notif2Id.toString()}`)
                .send({ state: 'UNREAD' })
                .expect(200);
            expect(res.body.state).toBe('UNREAD');
        });

        test('Should return 400 when state is invalid', async () => {
            const res = await request
                .patch(`/notifications/${notif1Id.toString()}`)
                .send({ state: 'INVALID_STATE' })
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 400 when body is empty', async () => {
            const res = await request
                .patch(`/notifications/${notif1Id.toString()}`)
                .send({})
                .expect(400);
            expect(res.body.message).toBe('Validation failed');
        });

        test('Should return 404 when notification does not exist', async () => {
            const fakeId = '000000000000000000000000';
            await request
                .patch(`/notifications/${fakeId}`)
                .send({ state: 'READ' })
                .expect(404);
        });
    });
});
