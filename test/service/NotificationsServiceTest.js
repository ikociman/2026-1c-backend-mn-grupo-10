const { describe, test, expect, beforeEach, afterEach } = require('@jest/globals');
const NotificationsService = require('../../src/service/NotificationsService');
const Notification = require('../../src/domain/Notification');
const { NOTIFICATIONS_UNREAD, NOTIFICATIONS_READ } = require('../../src/domain/NotificationsState');

describe('NotificationsService', () => {
    let notificationsService;
    let mockNotificationsRepository;
    let mockPatientService;
    let mockDoctorService;

    beforeEach(() => {
        mockNotificationsRepository = {
            save: jest.fn(),
            hasNotificationWithMessage: jest.fn(),
                getNotifications: jest.fn(),
                updateNotification: jest.fn()
        };
        mockPatientService = { getPatient: jest.fn() };
        mockDoctorService = { getDoctor: jest.fn() };

        notificationsService = new NotificationsService({
            notificationsRepository: mockNotificationsRepository,
            patientService: mockPatientService,
            doctorService: mockDoctorService
        });
    });

    describe('createNotification', () => {
        test('should save notification with default unread state and no procedure name', () => {
            const receiverId = 'p1';
            const message = 'Hello';
            const savedResult = { id: 'n1' };

            mockNotificationsRepository.save.mockResolvedValue(savedResult);

            return notificationsService.createNotification(receiverId, message)
                .then(result => {
                    expect(result).toBe(savedResult);
                    expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);

                    const savedNotification = mockNotificationsRepository.save.mock.calls[0][0];
                    expect(savedNotification).toBeInstanceOf(Notification);
                    expect(savedNotification.getReceiverId()).toBe(receiverId);
                    expect(savedNotification.getMessage()).toBe(message);
                    expect(savedNotification.getState()).toBe(NOTIFICATIONS_UNREAD);
                    expect(savedNotification.getProcedureName()).toBeUndefined();
                });
        });

        test('should save notification with procedure name when provided', () => {
            const receiverId = 'd1';
            const message = 'Reserved appointment';
            const procedureName = 'CONS_GENERAL';
            const savedResult = { id: 'n2' };

            mockNotificationsRepository.save.mockResolvedValue(savedResult);

            return notificationsService.createNotification(receiverId, message, NOTIFICATIONS_UNREAD, procedureName)
                .then(result => {
                    expect(result).toBe(savedResult);
                    expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);

                    const savedNotification = mockNotificationsRepository.save.mock.calls[0][0];
                    expect(savedNotification).toBeInstanceOf(Notification);
                    expect(savedNotification.getReceiverId()).toBe(receiverId);
                    expect(savedNotification.getMessage()).toBe(message);
                    expect(savedNotification.getState()).toBe(NOTIFICATIONS_UNREAD);
                    expect(savedNotification.getProcedureName()).toBe(procedureName);
                });
        });
    });

    describe('getNotifications', () => {
        const fixedDate = new Date('2026-05-12T10:00:00Z');
        const expectedReminder = `You have one appointment tomorrow ${fixedDate.toISOString().split('T')[0]}`;

        beforeEach(() => {
            jest.useFakeTimers().setSystemTime(fixedDate);
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should create reminder when it does not exist and return notifications', () => {
            const receiverId = 'p1';
            const state = 'UNREAD';
            const notifications = [{ id: 'n1' }];

            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(false);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId, state)
                .then(result => {
                    expect(result).toBe(notifications);
                    expect(mockNotificationsRepository.hasNotificationWithMessage)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(notificationsService.createNotification)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(mockNotificationsRepository.getNotifications)
                        .toHaveBeenCalledWith(receiverId, state);
                });
        });

        test('should not create reminder when it already exists', () => {
            const receiverId = 'p2';
            const state = 'READ';
            const notifications = [{ id: 'n2' }];

            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(true);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId, state)
                .then(result => {
                    expect(result).toBe(notifications);
                    expect(mockNotificationsRepository.hasNotificationWithMessage)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(notificationsService.createNotification).not.toHaveBeenCalled();
                    expect(mockNotificationsRepository.getNotifications)
                        .toHaveBeenCalledWith(receiverId, state);
                });
        });

        test('should forward undefined state when it is not provided', () => {
            const receiverId = 'p3';
            const notifications = [{ id: 'n3' }];

            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(false);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId)
                .then(result => {
                    expect(result).toBe(notifications);
                    expect(mockNotificationsRepository.hasNotificationWithMessage)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(notificationsService.createNotification)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(mockNotificationsRepository.getNotifications)
                        .toHaveBeenCalledWith(receiverId, undefined);
                });
        });
    });

    describe('updateNotification', () => {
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