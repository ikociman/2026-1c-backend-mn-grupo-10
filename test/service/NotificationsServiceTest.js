const { describe, test, expect, beforeEach } = require('@jest/globals');

jest.mock('mongoose');
jest.mock('../../src/dataBase/model/NotificationsDAO');

const NotificationsService = require('../../src/service/NotificationsService');
const { NOTIFICATIONS_READ, NOTIFICATIONS_UNREAD } = require('../../src/domain/NotificationsState');

describe('NotificationsService test', () => {
    let notificationsService;
    let mockNotificationsRepository;
    const USER_ID = '1';

    beforeEach(() => {
        mockNotificationsRepository = {
            getNotifications: jest.fn(),
            getById: jest.fn(),
            save: jest.fn()
        };


        notificationsService = new NotificationsService({
            notificationsRepository: mockNotificationsRepository
        });
    });

    describe('getNotifications', () => {
        test('Should return all notifications without state filter', async () => {
            const mockNotifications = [
                { getId: () => '1', getState: () => NOTIFICATIONS_UNREAD },
                { getId: () => '2', getState: () => NOTIFICATIONS_READ }
            ];

            mockNotificationsRepository.getNotifications.mockResolvedValue(mockNotifications);

            const result = await notificationsService.getNotifications(USER_ID, undefined);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(USER_ID, undefined);
            expect(result).toHaveLength(2);
            expect(result).toEqual(mockNotifications);
        });

        test('Should return only UNREAD notifications when state filter is provided', async () => {
            const mockNotifications = [
                { getId: () => '1', getState: () => NOTIFICATIONS_UNREAD },
                { getId: () => '3', getState: () => NOTIFICATIONS_UNREAD }
            ];

            mockNotificationsRepository.getNotifications.mockResolvedValue(mockNotifications);

            const result = await notificationsService.getNotifications(USER_ID, NOTIFICATIONS_UNREAD);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(USER_ID, NOTIFICATIONS_UNREAD);
            expect(result).toHaveLength(2);
            expect(result[0].getState()).toBe(NOTIFICATIONS_UNREAD);
            expect(result[1].getState()).toBe(NOTIFICATIONS_UNREAD);
        });

        test('Should return only READ notifications when state filter is provided', async () => {
            const mockNotifications = [
                { getId: () => '2', getState: () => NOTIFICATIONS_READ }
            ];

            mockNotificationsRepository.getNotifications.mockResolvedValue(mockNotifications);

            const result = await notificationsService.getNotifications(USER_ID, NOTIFICATIONS_READ);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(USER_ID, NOTIFICATIONS_READ);
            expect(result).toHaveLength(1);
            expect(result[0].getState()).toBe(NOTIFICATIONS_READ);
        });

        test('Should propagate repository error when repository fails', async () => {
            const error = new Error('DB error');
            mockNotificationsRepository.getNotifications.mockRejectedValue(error);

            try {
                await notificationsService.getNotifications(USER_ID, undefined);
                fail('Should have thrown an error');
            } catch (err) {
                expect(err).toEqual(error);
                expect(err.message).toBe('DB error');
            }
        });

        test('Should return empty array when no notifications are found', async () => {
            mockNotificationsRepository.getNotifications.mockResolvedValue([]);

            const result = await notificationsService.getNotifications(USER_ID, NOTIFICATIONS_UNREAD);

            expect(result).toHaveLength(0);
            expect(result).toEqual([]);
        });
    });
});

