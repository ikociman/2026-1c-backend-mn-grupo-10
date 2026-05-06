const { describe, test, expect, beforeEach } = require('@jest/globals');

jest.mock('mongoose');
jest.mock('../../src/dataBase/model/NotificationsDAO');

const NotificationsService = require('../../src/service/NotificationsService');
const { NOTIFICATIONS_READ, NOTIFICATIONS_UNREAD } = require('../../src/domain/NotificationsState');

describe('NotificationsService test', () => {
    let notificationsService;
    let mockNotificationsRepository;

    beforeEach(() => {
        mockNotificationsRepository = {
            getNotifications: jest.fn(),
            getById: jest.fn(),
            save: jest.fn(),
            updateNotification: jest.fn()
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

            const result = await notificationsService.getNotifications(undefined);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(undefined);
            expect(result).toHaveLength(2);
            expect(result).toEqual(mockNotifications);
        });

        test('Should return only UNREAD notifications when state filter is provided', async () => {
            const mockNotifications = [
                { getId: () => '1', getState: () => NOTIFICATIONS_UNREAD },
                { getId: () => '3', getState: () => NOTIFICATIONS_UNREAD }
            ];

            mockNotificationsRepository.getNotifications.mockResolvedValue(mockNotifications);

            const result = await notificationsService.getNotifications(NOTIFICATIONS_UNREAD);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(NOTIFICATIONS_UNREAD);
            expect(result).toHaveLength(2);
            expect(result[0].getState()).toBe(NOTIFICATIONS_UNREAD);
            expect(result[1].getState()).toBe(NOTIFICATIONS_UNREAD);
        });

        test('Should return only READ notifications when state filter is provided', async () => {
            const mockNotifications = [
                { getId: () => '2', getState: () => NOTIFICATIONS_READ }
            ];

            mockNotificationsRepository.getNotifications.mockResolvedValue(mockNotifications);

            const result = await notificationsService.getNotifications(NOTIFICATIONS_READ);

            expect(mockNotificationsRepository.getNotifications).toHaveBeenCalledWith(NOTIFICATIONS_READ);
            expect(result).toHaveLength(1);
            expect(result[0].getState()).toBe(NOTIFICATIONS_READ);
        });

        test('Should propagate repository error when repository fails', async () => {
            const error = new Error('DB error');
            mockNotificationsRepository.getNotifications.mockRejectedValue(error);

            try {
                await notificationsService.getNotifications(undefined);
                fail('Should have thrown an error');
            } catch (err) {
                expect(err).toEqual(error);
                expect(err.message).toBe('DB error');
            }
        });

        test('Should return empty array when no notifications are found', async () => {
            mockNotificationsRepository.getNotifications.mockResolvedValue([]);

            const result = await notificationsService.getNotifications(NOTIFICATIONS_UNREAD);

            expect(result).toHaveLength(0);
            expect(result).toEqual([]);
        });

        test('Should delegate updateNotification to repository and return updated notification', async () => {
            const notificationId = '507f1f77bcf86cd799439011';
            const changes = { state: NOTIFICATIONS_READ };
            const updatedNotification = {
                getId: () => notificationId,
                getState: () => NOTIFICATIONS_READ
            };

            mockNotificationsRepository.updateNotification.mockResolvedValue(updatedNotification);

            const result = await notificationsService.updateNotification(notificationId, changes);

            expect(mockNotificationsRepository.updateNotification).toHaveBeenCalledWith(notificationId, changes);
            expect(result).toBe(updatedNotification);
            expect(result.getState()).toBe(NOTIFICATIONS_READ);
        });

        test('Should propagate repository error when updateNotification fails', async () => {
            const error = new Error('Update error');
            mockNotificationsRepository.updateNotification.mockRejectedValue(error);

            try {
                await notificationsService.updateNotification('507f1f77bcf86cd799439011', { state: NOTIFICATIONS_READ });
                fail('Should have thrown an error');
            } catch (err) {
                expect(err).toEqual(error);
                expect(err.message).toBe('Update error');
            }
        });
    });
});

