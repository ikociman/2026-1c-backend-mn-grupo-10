const { describe, test, expect, beforeEach } = require('@jest/globals');

const NotificationsService = require('../../src/service/NotificationsService');
const { NOTIFICATIONS_READ } = require('../../src/domain/NotificationsState');

describe('NotificationsService updateNotification', () => {
    let notificationsService;
    let mockNotificationsRepository;

    beforeEach(() => {
        mockNotificationsRepository = {
            updateNotification: jest.fn()
        };

        notificationsService = new NotificationsService({
            notificationsRepository: mockNotificationsRepository
        });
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
