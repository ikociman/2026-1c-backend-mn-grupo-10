const { describe, test, expect, beforeEach } = require('@jest/globals');
const AppointmentService = require('../../src/service/AppointmentService');
const { NotFoundException, BadRequestException, ConflictException } = require('../../src/exception/HttpException');
const {
    APPOINTMENT_STATE_RESERVED,
    APPOINTMENT_STATE_CONFIRMED,
    APPOINTMENT_STATE_CANCELED,
    APPOINTMENT_STATE_DONE
} = require("../../src/domain/AppointmentState");

describe('AppointmentService test', () => {
    let appointmentService;
    let mockAppointmentRepository;

    beforeEach(() => {
        mockAppointmentRepository = {
            getById: jest.fn(),
            updateAppointment: jest.fn(),
            getAppointments: jest.fn(),
            save: jest.fn(),
            instance: jest.fn()
        };

        appointmentService = new AppointmentService({
            appointmentRepository: mockAppointmentRepository
        });
    });

    describe('patchAppointment', () => {
        test('Should patch appointment successfully when Appointment exists', () => {
            const appointmentId = '1';
            const userId = '999'; // Diferente a doctor/patient para ir al defaultUpdate
            const changes = { state: 'CONFIRMED', patient: 'Martin', reason: 'Appointment Confirmed' };

            const existingAppointment = {
                id: '1',
                dateHour: '2099-01-01T10:00:00.000Z',
                state: 'RESERVED',
                doctor: { id: '2' },
                patient: { id: '3' },
                historicalState: []
            };
            const updatedAppointment = { ...existingAppointment, ...changes };

            mockAppointmentRepository.getById.mockResolvedValue(existingAppointment);
            mockAppointmentRepository.updateAppointment.mockResolvedValue(updatedAppointment);

            return appointmentService.updateAppointment(appointmentId, changes, userId)
                .then(result => {
                    expect(mockAppointmentRepository.getById).toHaveBeenCalledWith('1');
                    expect(mockAppointmentRepository.updateAppointment).toHaveBeenCalledWith('1', changes);
                    expect(result).toBe(updatedAppointment);
                });
        });

         test("Should reject with NotFoundException when appointment doesn't exist", () => {
             const appointmentId = '999';
             const changes = { state: 'DONE', reason: 'No availability' };

             mockAppointmentRepository.getById.mockRejectedValue(new NotFoundException(`Appointment doesn't exist with id 999`));

             return appointmentService.updateAppointment(appointmentId, changes)
                 .catch(error => {
                     expect(error).toBeInstanceOf(NotFoundException);
                     expect(error.message).toBe(`Appointment doesn't exist with id 999`);
                     expect(mockAppointmentRepository.updateAppointment).not.toHaveBeenCalled();
                 });
         });

        test('Should reject with BadRequestException when appointment already occurred', () => {
            const appointmentId = '2';
            const userId = '999';
            const changes = { state: 'DONE', reason: 'Appointment occurred' };
            const existingAppointment = {
                id: '2',
                dateHour: '2000-01-01T10:00:00.000Z',
                state: 'CONFIRMED',
                doctor: { id: '2' },
                patient: { id: '3' },
                historicalState: []
            };

            mockAppointmentRepository.getById.mockResolvedValue(existingAppointment);

            return appointmentService.updateAppointment(appointmentId, changes, userId)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('Cannot update an appointment that has already occurred');
                    expect(mockAppointmentRepository.updateAppointment).not.toHaveBeenCalled();
                });
        });

        test('Should reject with BadRequestException when trying to update state to CANCELED', () => {
            const appointmentId = '3';
            const userId = '999';
            const changes = { state: 'CANCELED', reason: 'Patient requested cancellation' };
            const existingAppointment = {
                id: '3',
                dateHour: '2099-01-01T10:00:00.000Z',
                state: 'CONFIRMED',
                doctor: { id: '2' },
                patient: { id: '3' },
                historicalState: []
            };

            mockAppointmentRepository.getById.mockResolvedValue(existingAppointment);

            return appointmentService.updateAppointment(appointmentId, changes, userId)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('You cannot update an appointment to CANCELED state, use the DELETE endpoint instead');
                    expect(mockAppointmentRepository.updateAppointment).not.toHaveBeenCalled();
                });
        });

    });

    describe('getAppointments', () => {
        test('Should return appointments when repository resolves correctly', () => {
            const results = [
                { id: 1, doctorId: '1', state: 'RESERVED' },
                { id: 2, doctorId: '1', state: 'CONFIRMED' }
            ];

            mockAppointmentRepository.getAppointments.mockResolvedValue(results);

            return appointmentService.getAppointments('1', undefined, undefined, undefined, undefined, undefined)
                .then(data => {
                    expect(mockAppointmentRepository.getAppointments)
                        .toHaveBeenCalledWith('1', undefined, undefined, undefined, undefined, undefined);
                    expect(data).toBe(results);
                });
        });

        test('Should delegate to repository even when date range is provided', () => {
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAppointments(undefined, undefined, '2026-06-01', '2026-05-01', undefined, undefined)
                .then(data => {
                    expect(data).toEqual([]);
                    expect(mockAppointmentRepository.getAppointments)
                        .toHaveBeenCalledWith(undefined, undefined, '2026-06-01', '2026-05-01', undefined, undefined);
                });
        });

        test('Should propagate repository error when repository fails', () => {
            mockAppointmentRepository.getAppointments.mockRejectedValue(new Error('DB error'));

            return appointmentService.getAppointments(undefined, undefined, undefined, undefined, 'RESERVED', undefined)
                .catch(error => {
                    expect(error).toBeInstanceOf(Error);
                    expect(error.message).toBe('DB error');
                });
        });
    });

    describe('createAppointment', () => {
        let mockDoctorService;
        let mockPatientService;
        let mockHeadquarterService;
        let mockProcedureService;
        let mockAvailabilityService;
        let mockPlanService;
        let mockDoctor;
        let mockPatient;
        let mockHeadquarter;
        let mockProcedure;
        let mockPlan;

        beforeEach(() => {
            mockPlan = {
                getProcedureCoverages: jest.fn().mockReturnValue([])
            };

            mockDoctorService = {
                getDoctor: jest.fn(),
                doctorHasProcedure: jest.fn(),
                instance: jest.fn()
            };
            mockPatientService = {
                getPatient: jest.fn(),
                instance: jest.fn()
            };
            mockHeadquarterService = {
                getHeadquarter: jest.fn(),
                instance: jest.fn()
            };
            mockProcedureService = {
                getProcedure: jest.fn(),
                instance: jest.fn()
            };
            mockAvailabilityService = {
                isAvailable: jest.fn(),
                instance: jest.fn()
            };
            mockPlanService = {
                getCoverageLevel: jest.fn(),
                instance: jest.fn()
            };

            appointmentService = new AppointmentService({
                appointmentRepository: mockAppointmentRepository,
                doctorService: mockDoctorService,
                patientService: mockPatientService,
                headquarterService: mockHeadquarterService,
                procedureService: mockProcedureService,
                availabilityService: mockAvailabilityService,
                planService: mockPlanService
            });

            mockDoctor = {
                getId: jest.fn().mockReturnValue(1),
                getProcedures: jest.fn().mockReturnValue([{ getId: jest.fn().mockReturnValue(1) }]),
                getHeadquarters: jest.fn().mockReturnValue([{ getId: jest.fn().mockReturnValue(1) }])
            };

            mockPatient = {
                getId: jest.fn().mockReturnValue(1),
                getPlan: jest.fn().mockReturnValue(mockPlan)
            };

            mockHeadquarter = {
                getId: jest.fn().mockReturnValue(1)
            };

            mockProcedure = {
                getId: jest.fn().mockReturnValue(1),
                getMinutesDuration: jest.fn().mockReturnValue(30),
                getCost: jest.fn().mockReturnValue(100)
            };
        });

        test('Should create appointment successfully when all validations pass', () => {
            const createRequest = {
                doctorId: 1,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            const createdAppointment = {
                getId: jest.fn().mockReturnValue(1),
                getDateHour: jest.fn().mockReturnValue('2099-05-15T10:00:00.000Z'),
                getState: jest.fn().mockReturnValue('RESERVED')
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.doctorHasProcedure.mockReturnValue(true);
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);
            mockAppointmentRepository.save.mockResolvedValue(createdAppointment);

            return appointmentService.createAppointment(createRequest)
                .then(result => {
                    expect(mockDoctorService.getDoctor).toHaveBeenCalledWith(1);
                    expect(mockPatientService.getPatient).toHaveBeenCalledWith(1);
                    expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith(1);
                    expect(mockProcedureService.getProcedure).toHaveBeenCalledWith(1);
                    expect(mockAppointmentRepository.save).toHaveBeenCalled();
                    expect(result).toBe(createdAppointment);
                });
        });

        test('Should reject with BadRequestException when doctor does not perform the procedure', () => {
            const createRequest = {
                doctorId: 1,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.doctorHasProcedure.mockReturnValue(false);

            return appointmentService.createAppointment(createRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('Doctor does not perform the requested procedure');
                    expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
                });
        });

        test('Should reject with BadRequestException when doctor is not available at requested time', () => {
            const createRequest = {
                doctorId: 1,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.doctorHasProcedure.mockReturnValue(true);
            mockAvailabilityService.isAvailable.mockReturnValue(false);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.createAppointment(createRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('Doctor is not available at the requested time and headquarter');
                    expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
                });
        });

        test('Should reject with BadRequestException when doctor has conflicting appointment', () => {
            const createRequest = {
                doctorId: 1,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            const conflictingAppointment = {
                dateHour: '2099-05-15T10:15:00.000Z',
                duration: 30,
                state: APPOINTMENT_STATE_RESERVED
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.doctorHasProcedure.mockReturnValue(true);
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockAppointmentRepository.getAppointments.mockResolvedValue([conflictingAppointment]);

            return appointmentService.createAppointment(createRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('Doctor is not available at the requested time and headquarter');
                    expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
                });
        });

        test('Should propagate error when doctorService fails', () => {
            const createRequest = {
                doctorId: 999,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            mockDoctorService.getDoctor.mockRejectedValue(new NotFoundException('Doctor not found'));

            return appointmentService.createAppointment(createRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(NotFoundException);
                    expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
                });
        });

        test('Should calculate appointment cost based on patient plan coverage', () => {
            const createRequest = {
                doctorId: 1,
                patientId: 1,
                headquarterId: 1,
                procedureId: 1,
                dateHour: '2099-05-15T10:00:00.000Z'
            };

            const createdAppointment = {
                getId: jest.fn().mockReturnValue(1),
                getDateHour: jest.fn().mockReturnValue('2099-05-15T10:00:00.000Z'),
                getState: jest.fn().mockReturnValue('RESERVED')
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.doctorHasProcedure.mockReturnValue(true);
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockPlanService.getCoverageLevel.mockReturnValue('PARTIAL');
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);
            mockAppointmentRepository.save.mockResolvedValue(createdAppointment);

            return appointmentService.createAppointment(createRequest)
                .then(result => {
                    expect(mockPlanService.getCoverageLevel).toHaveBeenCalledWith(mockPlan, mockProcedure);
                    expect(result).toBe(createdAppointment);
                });
        });
    });

    describe('getAvailableAppointments', () => {
        let mockDoctorService;
        let mockPatientService;
        let mockHeadquarterService;
        let mockProcedureService;
        let mockAvailabilityService;
        let mockPlanService;
        let mockDoctor;
        let mockPatient;
        let mockHeadquarter;
        let mockProcedure;
        let mockPlan;

        beforeEach(() => {
            mockPlan = {
                getProcedureCoverages: jest.fn().mockReturnValue([])
            };

            mockDoctorService = {
                getDoctor: jest.fn(),
                getDoctorsByProcedure: jest.fn(),
                doctorHasProcedure: jest.fn(),
                instance: jest.fn()
            };
            mockPatientService = {
                getPatient: jest.fn(),
                instance: jest.fn()
            };
            mockHeadquarterService = {
                getHeadquarter: jest.fn(),
                instance: jest.fn()
            };
            mockProcedureService = {
                getProcedure: jest.fn(),
                instance: jest.fn()
            };
            mockAvailabilityService = {
                isAvailable: jest.fn(),
                instance: jest.fn()
            };
            mockPlanService = {
                getCoverageLevel: jest.fn(),
                instance: jest.fn()
            };

            appointmentService = new AppointmentService({
                appointmentRepository: mockAppointmentRepository,
                doctorService: mockDoctorService,
                patientService: mockPatientService,
                headquarterService: mockHeadquarterService,
                procedureService: mockProcedureService,
                availabilityService: mockAvailabilityService,
                planService: mockPlanService
            });

            mockDoctor = {
                getId: jest.fn().mockReturnValue('1'),
                getProcedures: jest.fn().mockReturnValue([{ getId: jest.fn().mockReturnValue('1') }]),
                getHeadquarters: jest.fn().mockReturnValue(['1'])
            };

            mockPatient = {
                getId: jest.fn().mockReturnValue('1'),
                getPlan: jest.fn().mockReturnValue(mockPlan)
            };

            mockHeadquarter = {
                getId: jest.fn().mockReturnValue('1')
            };

            // Duración de 480 minutos (8h) => 2 slots por día UTC para tests predecibles
            mockProcedure = {
                id: '1',
                getId: jest.fn().mockReturnValue('1'),
                getMinutesDuration: jest.fn().mockReturnValue(480),
                getCost: jest.fn().mockReturnValue(100)
            };
        });

        test('Should return empty list when no slots are available', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(false);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockPatientService.getPatient).toHaveBeenCalledWith('1');
                    expect(mockProcedureService.getProcedure).toHaveBeenCalledWith('1');
                    expect(mockDoctorService.getDoctor).toHaveBeenCalledWith('1');
                    expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith('1');
                    expect(result).toEqual([]);
                });
        });

        test('Should return available appointments when slots are available', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(result.length).toBeGreaterThan(0);
                    result.forEach(slot => {
                        expect(slot.doctor).toBe(mockDoctor);
                        expect(slot.headquarter).toBe(mockHeadquarter);
                        expect(slot.procedure).toBe(mockProcedure);
                        expect(slot.duration).toBe(480);
                    });
                });
        });

        test('Should return appointments sorted by dateHour ascending', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    for (let i = 1; i < result.length; i++) {
                        expect(new Date(result[i].dateHour).getTime())
                            .toBeGreaterThanOrEqual(new Date(result[i - 1].dateHour).getTime());
                    }
                });
        });

        test('Should query doctors by procedure when doctorId is not provided', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctorsByProcedure.mockResolvedValue([mockDoctor]);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(false);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', undefined, '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockDoctorService.getDoctor).not.toHaveBeenCalled();
                    expect(mockDoctorService.getDoctorsByProcedure).toHaveBeenCalledWith(mockProcedure.id);
                    expect(result).toEqual([]);
                });
        });

        test('Should skip headquarter lookup when headquarterId is not provided', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(false);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', '1', undefined, '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockHeadquarterService.getHeadquarter).not.toHaveBeenCalled();
                    expect(result).toEqual([]);
                });
        });

        test('Should filter out doctors that do not work at the requested headquarter', () => {
            const mockDoctorAtOther = {
                getId: jest.fn().mockReturnValue('2'),
                getProcedures: jest.fn().mockReturnValue([{ getId: jest.fn().mockReturnValue('1') }]),
                getHeadquarters: jest.fn().mockReturnValue(['other-hq'])
            };

            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctorsByProcedure.mockResolvedValue([mockDoctorAtOther]);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAvailabilityService.isAvailable.mockReturnValue(true);
            mockAppointmentRepository.getAppointments.mockResolvedValue([]);

            return appointmentService.getAvailableAppointments('1', '1', undefined, '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(result).toEqual([]);
                    expect(mockAvailabilityService.isAvailable).not.toHaveBeenCalled();
                });
        });

        test('Should propagate error when patient is not found', () => {
            mockPatientService.getPatient.mockRejectedValue(new NotFoundException('Patient not found'));

            return appointmentService.getAvailableAppointments('999', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .catch(error => {
                    expect(error).toBeInstanceOf(NotFoundException);
                    expect(error.message).toBe('Patient not found');
                    expect(mockProcedureService.getProcedure).not.toHaveBeenCalled();
                });
        });

        test('Should propagate error when procedure is not found', () => {
            mockPatientService.getPatient.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockRejectedValue(new NotFoundException('Procedure not found'));

            return appointmentService.getAvailableAppointments('1', '999', '1', '1', '2099-05-15T00:00:00.000Z')
                .catch(error => {
                    expect(error).toBeInstanceOf(NotFoundException);
                    expect(error.message).toBe('Procedure not found');
                    expect(mockDoctorService.getDoctor).not.toHaveBeenCalled();
                });
        });
    });

    describe('deleteAppointment', () => {
        test('Should delete appointment successfully when appointment is RESERVED', () => {
            const existingAppointment = {
                id: '1',
                state: APPOINTMENT_STATE_RESERVED,
                patient: 'Martin',
                dateHour: '2099-01-01T10:00:00.000Z',
                historicalState: []
            };

            mockAppointmentRepository.getById.mockResolvedValue(existingAppointment);
            mockAppointmentRepository.updateAppointment.mockResolvedValue({ ...existingAppointment, state: APPOINTMENT_STATE_CANCELED });

            return appointmentService.deleteAppointment('1', 'Test reason')
                .then(result => {
                    expect(result.state).toBe(APPOINTMENT_STATE_CANCELED);
                });
        });

        test('Should reject with ConflictException when appointment is in DONE state', () => {
            // Cita ya completada
            const existingAppointment = { id: 2, state: 'DONE', patient: 'Martin' };

            mockAppointmentRepository.getById.mockResolvedValue(existingAppointment);

            // Debe rechazar
            return appointmentService.deleteAppointment('2')
                .catch(error => {
                    expect(error).toBeInstanceOf(ConflictException);
                    expect(error.message).toBe('Cannot cancel appointment in DONE state');
                    expect(mockAppointmentRepository.updateAppointment).not.toHaveBeenCalled();
                });
        });

        test('Should reject with NotFoundException when appointment does not exist', () => {
            // Mock rechaza porque no existe
            mockAppointmentRepository.getById.mockRejectedValue(
                new NotFoundException(`Appointment doesn't exist with id 999`)
            );

            // Debe rechazar
            return appointmentService.deleteAppointment('999')
                .catch(error => {
                    expect(error).toBeInstanceOf(NotFoundException);
                    expect(mockAppointmentRepository.updateAppointment).not.toHaveBeenCalled();
                });
        });

    });

});
