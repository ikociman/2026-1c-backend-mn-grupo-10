const { describe, test, expect, beforeEach, afterEach } = require('@jest/globals');
const NotificationsService = require('../../src/service/NotificationsService');
const Notification = require('../../src/domain/Notification');
const { NOTIFICATIONS_UNREAD, NOTIFICATIONS_READ } = require('../../src/domain/NotificationsState');
const {
    APPOINTMENT_STATE_RESERVED,
    APPOINTMENT_STATE_CONFIRMED,
    APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION,
    APPOINTMENT_STATE_CANCELED
} = require('../../src/domain/AppointmentState');

describe('NotificationsService', () => {
    let notificationsService;
    let mockNotificationsRepository;
    let mockAppointmentRepository;
    let mockPatientService;
    let mockDoctorService;

    beforeEach(() => {
        mockNotificationsRepository = {
            save: jest.fn(),
            hasNotificationWithMessage: jest.fn(),
                getNotifications: jest.fn(),
                updateNotification: jest.fn()
        };
        mockAppointmentRepository = {
            getAppointments: jest.fn()
        };
        mockPatientService = { getPatient: jest.fn() };
        mockDoctorService = { getDoctor: jest.fn(), getDoctorByUserId: jest.fn() };

        notificationsService = new NotificationsService({
            notificationsRepository: mockNotificationsRepository,
            appointmentRepository: mockAppointmentRepository,
            patientService: mockPatientService,
            doctorService: mockDoctorService
        });
    });

    describe('createNotification', () => {
        test('should save notification with default unread state and no procedure name', () => {
            const receiverId = 'p1';
            const message = 'Hello';
            const savedDomain = new Notification('n1', receiverId, NOTIFICATIONS_UNREAD, message, undefined);

            mockNotificationsRepository.save.mockResolvedValue(savedDomain);

            return notificationsService.createNotification(receiverId, message)
                .then(result => {
                    expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);

                    const savedNotification = mockNotificationsRepository.save.mock.calls[0][0];
                    expect(savedNotification).toBeInstanceOf(Notification);
                    expect(savedNotification.getReceiverId()).toBe(receiverId);
                    expect(savedNotification.getMessage()).toBe(message);
                    expect(savedNotification.getState()).toBe(NOTIFICATIONS_UNREAD);
                    expect(savedNotification.getProcedureName()).toBeUndefined();

                    expect(result).toBeDefined();
                    expect(result.id).toBe('n1');
                    expect(result.receiverId).toBe(receiverId);
                    expect(result.state).toBe(NOTIFICATIONS_UNREAD);
                    expect(result.message).toBe(message);
                });
        });

        test('should save notification with procedure name when provided', () => {
            const receiverId = 'd1';
            const message = 'Reserved appointment';
            const procedureName = 'CONS_GENERAL';
            const savedDomain = new Notification('n2', receiverId, NOTIFICATIONS_UNREAD, message, procedureName);

            mockNotificationsRepository.save.mockResolvedValue(savedDomain);

            return notificationsService.createNotification(receiverId, message, NOTIFICATIONS_UNREAD, procedureName)
                .then(result => {
                    expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);

                    const savedNotification = mockNotificationsRepository.save.mock.calls[0][0];
                    expect(savedNotification).toBeInstanceOf(Notification);
                    expect(savedNotification.getReceiverId()).toBe(receiverId);
                    expect(savedNotification.getMessage()).toBe(message);
                    expect(savedNotification.getState()).toBe(NOTIFICATIONS_UNREAD);
                    expect(savedNotification.getProcedureName()).toBe(procedureName);

                    expect(result).toBeDefined();
                    expect(result.id).toBe('n2');
                    expect(result.receiverId).toBe(receiverId);
                    expect(result.state).toBe(NOTIFICATIONS_UNREAD);
                    expect(result.message).toBe(message);
                    expect(result.procedureName).toBe(procedureName);
                });
        });
    });

    describe('getNotifications', () => {
        const fixedDate = new Date('2026-05-12T10:00:00Z');
        const expectedReminder = 'You have appointments tomorrow 2026-05-13';

        beforeEach(() => {
            jest.useFakeTimers().setSystemTime(fixedDate);
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should create reminder when it does not exist and return notifications', () => {
            const receiverId = 'p1';
            const state = 'UNREAD';
            const notifications = [new Notification('n1', receiverId, state, 'm1', null)];

            mockPatientService.getPatientByUserId = jest.fn().mockResolvedValue({ id: 'patient-1' });
            mockDoctorService.getDoctorByUserId.mockRejectedValue(new Error('doctor not found'));
            mockAppointmentRepository.getAppointments.mockResolvedValue([
                { state: APPOINTMENT_STATE_RESERVED }
            ]);
            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(false);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId, state)
                .then(result => {
                    expect(result).toBeDefined();
                    expect(result.length).toBe(1);
                    expect(result[0].id).toBe('n1');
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
            const notifications = [new Notification('n2', receiverId, state, 'm2', null)];

            mockPatientService.getPatientByUserId = jest.fn().mockResolvedValue({ id: 'patient-1' });
            mockDoctorService.getDoctorByUserId.mockRejectedValue(new Error('doctor not found'));
            mockAppointmentRepository.getAppointments.mockResolvedValue([
                { state: APPOINTMENT_STATE_CONFIRMED }
            ]);
            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(true);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId, state)
                .then(result => {
                    expect(result).toBeDefined();
                    expect(result.length).toBe(1);
                    expect(result[0].id).toBe('n2');
                    expect(mockNotificationsRepository.hasNotificationWithMessage)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(notificationsService.createNotification).not.toHaveBeenCalled();
                    expect(mockNotificationsRepository.getNotifications)
                        .toHaveBeenCalledWith(receiverId, state);
                });
        });

        test('should forward undefined state when it is not provided', () => {
            const receiverId = 'p3';
            const notifications = [new Notification('n3', receiverId, NOTIFICATIONS_UNREAD, 'm3', null)];

            mockPatientService.getPatientByUserId = jest.fn().mockResolvedValue({ id: 'patient-1' });
            mockDoctorService.getDoctorByUserId.mockRejectedValue(new Error('doctor not found'));
            mockAppointmentRepository.getAppointments.mockResolvedValue([
                { state: APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION }
            ]);
            mockNotificationsRepository.hasNotificationWithMessage.mockResolvedValue(false);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId)
                .then(result => {
                    expect(result).toBeDefined();
                    expect(result.length).toBe(1);
                    expect(result[0].id).toBe('n3');
                    expect(mockNotificationsRepository.hasNotificationWithMessage)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(notificationsService.createNotification)
                        .toHaveBeenCalledWith(receiverId, expectedReminder);
                    expect(mockNotificationsRepository.getNotifications)
                        .toHaveBeenCalledWith(receiverId, undefined);
                });
        });

        test('should not create reminder when user has no appointments tomorrow', () => {
            const receiverId = 'p4';
            const notifications = [new Notification('n4', receiverId, NOTIFICATIONS_UNREAD, 'm4', null)];

            mockPatientService.getPatientByUserId = jest.fn().mockResolvedValue({ id: 'patient-1' });
            mockDoctorService.getDoctorByUserId.mockRejectedValue(new Error('doctor not found'));
            mockAppointmentRepository.getAppointments.mockResolvedValue([
                { state: APPOINTMENT_STATE_CANCELED }
            ]);
            mockNotificationsRepository.getNotifications.mockResolvedValue(notifications);
            jest.spyOn(notificationsService, 'createNotification').mockResolvedValue({ id: 'n0' });

            return notificationsService.getNotifications(receiverId)
                .then(() => {
                    expect(mockNotificationsRepository.hasNotificationWithMessage).not.toHaveBeenCalled();
                    expect(notificationsService.createNotification).not.toHaveBeenCalled();
                });
        });
    });

    describe('updateNotification', () => {
        test('Should delegate updateNotification to repository and return updated notification', async () => {
            const notificationId = '507f1f77bcf86cd799439011';
            const changes = { state: NOTIFICATIONS_READ };
            const updatedNotification = new Notification(notificationId, 'r1', NOTIFICATIONS_READ, 'msg', null);

            mockNotificationsRepository.updateNotification.mockResolvedValue(updatedNotification);

            const result = await notificationsService.updateNotification(notificationId, changes);

            expect(mockNotificationsRepository.updateNotification).toHaveBeenCalledWith(notificationId, changes);
            expect(result).toBeDefined();
            expect(result.id).toBe(notificationId);
            expect(result.state).toBe(NOTIFICATIONS_READ);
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
