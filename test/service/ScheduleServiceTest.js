const { describe, test, expect, beforeEach } = require('@jest/globals');
const ScheduleService = require('../../src/service/ScheduleService');

describe('ScheduleService test', () => {
    let scheduleService;
    let mockAppointmentService;
    let mockDoctorService;
    let mockPatientService;
    let mockHeadquarterService;
    let mockProcedureService;
    let mockPlanService;
    let mockDoctor;
    let mockPatient;
    let mockHeadquarter;
    let mockProcedure;
    let mockPlan;

    beforeEach(() => {
        mockPlan = {
            procedureCoverages: []
        };

        mockAppointmentService = {
            isAvailable: jest.fn(),
            getAppointments: jest.fn(),
            instance: jest.fn()
        };
        mockDoctorService = {
            getDoctor: jest.fn(),
            getDoctorsByProcedure: jest.fn(),
            instance: jest.fn()
        };
        mockPatientService = {
            getPatientByUserId: jest.fn(),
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
        mockPlanService = {
            getCoverageLevel: jest.fn(),
            instance: jest.fn()
        };

        scheduleService = new ScheduleService({
            appointmentService: mockAppointmentService,
            doctorService: mockDoctorService,
            patientService: mockPatientService,
            headquarterService: mockHeadquarterService,
            procedureService: mockProcedureService,
            planService: mockPlanService
        });

        mockDoctor = {
            id: '1',
            userId: '2',
            name: 'Dr. Test',
            registration: 'MP-1',
            proceduresIds: ['1'],
            headquartersIds: ['1'],
            availabilities: []
        };

        mockPatient = {
            id: '1',
            plan: mockPlan
        };

        mockHeadquarter = {
            id: '1'
        };

        mockProcedure = {
            id: '1',
            code: '1',
            description: 'Consultation',
            durationMinutes: 480,
            cost: 100
        };
    });

    describe('getSlots', () => {
        test('Should return empty list when no slots are available', () => {
            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(false);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockPatientService.getPatientByUserId).toHaveBeenCalledWith('1');
                    expect(mockProcedureService.getProcedure).toHaveBeenCalledWith('1');
                    expect(mockDoctorService.getDoctor).toHaveBeenCalledWith('1');
                    expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith('1');
                    expect(result).toEqual([]);
                });
        });

        test('Should return available slots when slots are available', () => {
            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(true);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(result.length).toBeGreaterThan(0);
                    result.forEach(slot => {
                        expect(slot.doctor.id).toBe('1');
                        expect(slot.headquarter.id).toBe('1');
                        expect(slot.procedure.code).toBe('1');
                        expect(slot.duration).toBe(480);
                    });
                });
        });

        test('Should return slots sorted by dateHour ascending', () => {
            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(true);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', '1', '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    for (let i = 1; i < result.length; i++) {
                        expect(new Date(result[i].dateHour).getTime())
                            .toBeGreaterThanOrEqual(new Date(result[i - 1].dateHour).getTime());
                    }
                });
        });

        test('Should query doctors by procedure when doctorId is not provided', () => {
            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctorsByProcedure.mockResolvedValue([mockDoctor]);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(false);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', undefined, '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockDoctorService.getDoctor).not.toHaveBeenCalled();
                    expect(mockDoctorService.getDoctorsByProcedure).toHaveBeenCalledWith(mockProcedure.id);
                    expect(result).toEqual([]);
                });
        });

        test('Should skip headquarter lookup when headquarterId is not provided', () => {
            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(false);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', '1', undefined, '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(mockHeadquarterService.getHeadquarter).not.toHaveBeenCalled();
                    expect(result).toEqual([]);
                });
        });

        test('Should filter out doctors that do not work at the requested headquarter', () => {
            const mockDoctorAtOther = {
                id: '2',
                userId: '2',
                name: 'Dr. Other',
                registration: 'MP-2',
                proceduresCodes: ['1'],
                headquartersIds: ['other-hq'],
                availabilities: []
            };

            mockPatientService.getPatientByUserId.mockResolvedValue(mockPatient);
            mockProcedureService.getProcedure.mockResolvedValue(mockProcedure);
            mockDoctorService.getDoctorsByProcedure.mockResolvedValue([mockDoctorAtOther]);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter);
            mockPlanService.getCoverageLevel.mockReturnValue('TOTAL');
            mockAppointmentService.isAvailable.mockResolvedValue(true);
            mockAppointmentService.getAppointments.mockResolvedValue([]);

            return scheduleService.getSlots('1', '1', undefined, '1', '2099-05-15T00:00:00.000Z')
                .then(result => {
                    expect(result).toEqual([]);
                    expect(mockAppointmentService.isAvailable).not.toHaveBeenCalled();
                });
        });
    });
});
