const { describe, test, expect, beforeEach } = require('@jest/globals');
const NotificationsService = require('../../src/service/NotificationsService');
const Notification = require('../../src/domain/Notification');
const { NOTIFICATIONS_UNREAD } = require('../../src/domain/NotificationsState');
const { BadRequestException } = require('../../src/exception/HttpException');

describe('NotificationsService createNotification', () => {
    let notificationsService;
    let mockNotificationsRepository;
    let mockPatientService;
    let mockDoctorService;

    beforeEach(() => {
        mockNotificationsRepository = {
            save: jest.fn()
        };
        mockPatientService = {
            getPatient: jest.fn()
        };
        mockDoctorService = {
            getDoctor: jest.fn()
        };

        notificationsService = new NotificationsService({
            notificationsRepository: mockNotificationsRepository,
            patientService: mockPatientService,
            doctorService: mockDoctorService
        });
    });

    test('should create notification when patient exists', () => {
        const receiverId = 'p1';
        const message = 'Hello';
        const appointmentId = 'a1';
        const procedureName = 'Proc';
        const savedResult = { id: 'n1' };

        mockPatientService.getPatient.mockResolvedValue({ id: receiverId });
        mockNotificationsRepository.save.mockResolvedValue(savedResult);

        return notificationsService.createNotification(receiverId, message, undefined, appointmentId, procedureName)
            .then(result => {
                expect(result).toBe(savedResult);
                expect(mockPatientService.getPatient).toHaveBeenCalledWith(receiverId);
                expect(mockDoctorService.getDoctor).not.toHaveBeenCalled();
                expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);

                const savedNotification = mockNotificationsRepository.save.mock.calls[0][0];
                expect(savedNotification).toBeInstanceOf(Notification);
                expect(savedNotification.getReceiverId()).toBe(receiverId);
                expect(savedNotification.getMessage()).toBe(message);
                expect(savedNotification.getState()).toBe(NOTIFICATIONS_UNREAD);
                expect(savedNotification.getAppointmentId()).toBe(appointmentId);
                expect(savedNotification.getProcedureName()).toBe(procedureName);
            });
    });

    test('should create notification when patient not found and doctor exists', () => {
        const receiverId = 'd1';
        const message = 'Doctor msg';
        const savedResult = { id: 'n2' };

        mockPatientService.getPatient.mockRejectedValue(new Error('Not found'));
        mockDoctorService.getDoctor.mockResolvedValue({ id: receiverId });
        mockNotificationsRepository.save.mockResolvedValue(savedResult);

        return notificationsService.createNotification(receiverId, message)
            .then(result => {
                expect(result).toBe(savedResult);
                expect(mockPatientService.getPatient).toHaveBeenCalledWith(receiverId);
                expect(mockDoctorService.getDoctor).toHaveBeenCalledWith(receiverId);
                expect(mockNotificationsRepository.save).toHaveBeenCalledTimes(1);
            });
    });

    test('should reject with BadRequestException when user does not exist', () => {
        const receiverId = 'missing';

        mockPatientService.getPatient.mockRejectedValue(new Error('Not found'));
        mockDoctorService.getDoctor.mockResolvedValue(null);

        return notificationsService.createNotification(receiverId, 'msg')
            .catch(err => {
                expect(err).toBeInstanceOf(BadRequestException);
                expect(err.message).toContain(`User with id ${receiverId} not found`);
                expect(mockNotificationsRepository.save).not.toHaveBeenCalled();
            });
    });
});

