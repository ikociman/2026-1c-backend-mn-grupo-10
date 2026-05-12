const { describe, test, expect, beforeEach } = require('@jest/globals');
const AvailabilityService = require('../../src/service/AvailabilityService');
const Availability = require('../../src/domain/Availability');
const Doctor = require('../../src/domain/Doctor');
const Headquarter = require('../../src/domain/Headquarter');
const { ConflictException, BadRequestException } = require('../../src/exception/HttpException');

describe('AvailabilityService test', () => {
    let availabilityService;
    let mockDoctorService;
    let mockHeadquarterService;
    let mockDoctor;
    let mockDoctorWithAvailability;
    let mockAvailability;
    let mockHeadquarter1;
    let mockHeadquarter2;

    beforeEach(() => {
        // Mock DoctorService
        mockDoctorService = {
            getDoctor: jest.fn(),
            updateDoctor: jest.fn(),
            doctorHasHeadquarter: jest.fn(),
            deleteAvailability: jest.fn(),
            instance: jest.fn()
        };

        // Mock HeadquarterService
        mockHeadquarterService = {
            getHeadquarter: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependencies
        availabilityService = new AvailabilityService({
            doctorService: mockDoctorService,
            headquarterService: mockHeadquarterService
        });

        // Setup mock headquarters
        mockHeadquarter1 = new Headquarter(1, 'HQ 1', 'Address 1');
        mockHeadquarter2 = new Headquarter(2, 'HQ 2', 'Address 2');

        // Setup mock doctor with headquarters
        mockDoctor = new Doctor(
            1,
            null,
            '12345',
            'Dr. Test',
            [],
            [mockHeadquarter1.getId(), mockHeadquarter2.getId()],
            []
        );

        // Setup mock doctor with availability for deleteAvailability test
        const availability1 = new Availability('MONDAY', '09:00', '13:00', mockHeadquarter1.getId());
        const availability2 = new Availability('TUESDAY', '22:00', '23:00', mockHeadquarter1.getId());
        mockDoctorWithAvailability = new Doctor(
            1,
            null,
            '12345',
            'Dr. Test with Availability',
            [],
            [mockHeadquarter1.getId(), mockHeadquarter2.getId()],
            [availability1, availability2]
        );

        // Setup default mock return values
        mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);
    });

    describe('createAvailability', () => {
        test('should create availability successfully when no conflicts exist', () => {
            const doctorId = 1;
            const availabilityRequest = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter1);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);

            return availabilityService.createAvailability(doctorId, availabilityRequest)
                .then(result => {
                    expect(mockDoctorService.getDoctor).toHaveBeenCalledWith(doctorId);
                    expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith('1');
                    expect(mockDoctor.getAvailabilities().length).toBe(1);
                    expect(mockDoctor.getAvailabilities()[0].getWeekDay()).toBe('MONDAY');
                    expect(mockDoctorService.updateDoctor).toHaveBeenCalledWith(mockDoctor);
                });
        });

        test('should throw ConflictException when availability overlaps on same weekday', () => {
            const doctorId = 1;
            const existingAvailability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(existingAvailability);

            const overlappingRequest = {
                weekDay: 'MONDAY',
                startTime: '14:00',
                endTime: '18:00',
                headquarterId: '1'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter1);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);

            return availabilityService.createAvailability(doctorId, overlappingRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(ConflictException);
                    expect(error.message).toBe('Availability overlaps with existing doctor availability');
                    expect(mockDoctorService.updateDoctor).not.toHaveBeenCalled();
                });
        });

        test('should allow same time on different weekdays', () => {
            const doctorId = 1;
            const mondayAvailability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(mondayAvailability);

            const tuesdayRequest = {
                weekDay: 'TUESDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter1);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);

            return availabilityService.createAvailability(doctorId, tuesdayRequest)
                .then(result => {
                    expect(mockDoctor.getAvailabilities().length).toBe(2);
                    expect(mockDoctorService.updateDoctor).toHaveBeenCalled();
                });
        });

        test('should reject when doctor does not work at headquarter', () => {
            const doctorId = 1;
            const doctorWithoutHQ = new Doctor(1, null, '12345', 'Dr. Test', [], [mockHeadquarter1.getId()], []);
            const invalidHeadquarter = new Headquarter(99, 'Invalid HQ', 'Invalid Address');

            const availabilityRequest = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '99'
            };

            mockDoctorService.getDoctor.mockResolvedValue(doctorWithoutHQ);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(invalidHeadquarter);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(false);

            return availabilityService.createAvailability(doctorId, availabilityRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(BadRequestException);
                    expect(error.message).toBe('Doctor does not work at this headquarter');
                    expect(mockDoctorService.updateDoctor).not.toHaveBeenCalled();
                });
        });

        test('should reject with ConflictException when startTime equals existing endTime on same day', () => {
            const doctorId = 1;
            const existingAvailability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(existingAvailability);

            const adjacentRequest = {
                weekDay: 'MONDAY',
                startTime: '17:00',
                endTime: '18:00',
                headquarterId: '1'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter1);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);

            return availabilityService.createAvailability(doctorId, adjacentRequest)
                .catch(error => {
                    expect(error).toBeInstanceOf(ConflictException);
                });
        });

        test('should reject when doctorService.getDoctor fails', () => {
            const doctorId = 999;
            const availabilityRequest = {
                weekDay: 'MONDAY',
                startTime: '09:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            const error = new Error('Doctor not found');
            mockDoctorService.getDoctor.mockRejectedValue(error);

            return availabilityService.createAvailability(doctorId, availabilityRequest)
                .catch(err => {
                    expect(err.message).toBe('Doctor not found');
                    expect(mockDoctorService.updateDoctor).not.toHaveBeenCalled();
                });
        });

        test('should add multiple non-overlapping availabilities', () => {
            const doctorId = 1;
            const availability1 = new Availability('MONDAY', '09:00', '12:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(availability1);

            const request2 = {
                weekDay: 'MONDAY',
                startTime: '13:00',
                endTime: '17:00',
                headquarterId: '1'
            };

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockHeadquarterService.getHeadquarter.mockResolvedValue(mockHeadquarter1);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);

            return availabilityService.createAvailability(doctorId, request2)
                .then(result => {
                    expect(mockDoctor.getAvailabilities().length).toBe(2);
                });
        });
    });

    describe('invalidAvailability', () => {
        test('should return false when no availabilities exist', () => {
            const availability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            expect(availabilityService.invalidAvailability(mockDoctor, availability)).toBe(false);
        });

        test('should return true when availability overlaps', () => {
            const existingAvailability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(existingAvailability);

            const newAvailability = new Availability('MONDAY', '14:00', '18:00', mockHeadquarter1.getId());
            expect(availabilityService.invalidAvailability(mockDoctor, newAvailability)).toBe(true);
        });

        test('should return false when availability is on different weekday', () => {
            const existingAvailability = new Availability('MONDAY', '09:00', '17:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(existingAvailability);

            const newAvailability = new Availability('TUESDAY', '09:00', '17:00', mockHeadquarter1.getId());
            expect(availabilityService.invalidAvailability(mockDoctor, newAvailability)).toBe(false);
        });
    });

    describe('modifyAvailability', () => {

        test("should throw ConflictException when modified availability overlaps with another availability on the same day", async () => {
            const availability1 = new Availability('MONDAY', '09:00', '11:00', mockHeadquarter1.getId());
            const availability2 = new Availability('MONDAY', '14:00', '16:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(availability1);
            mockDoctor.addAvailability(availability2);

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);

            const request = { startTime: '10:00' };

            await expect(
                availabilityService.modifyAvailability(1, 'MONDAY', '14:00', request)
            ).rejects.toThrow(ConflictException);

            expect(mockDoctorService.updateDoctor).not.toHaveBeenCalled();
        });

        test("should modify availability when it does not overlap with another availability on the same day", async () => {
            const availability1 = new Availability('MONDAY', '09:00', '11:00', mockHeadquarter1.getId());
            const availability2 = new Availability('MONDAY', '14:00', '16:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(availability1);
            mockDoctor.addAvailability(availability2);

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);

            const request = { startTime: '12:00' };

            await availabilityService.modifyAvailability(1, 'MONDAY', '14:00', request);

            expect(mockDoctorService.updateDoctor).toHaveBeenCalledWith(mockDoctor);
            expect(availability2.getStartTime()).toBe('12:00');
        });

        test("should change availability headquarter successfully", async () => {
            const availability = new Availability('MONDAY', '14:00', '16:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(availability);

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(true);

            const newHeadquarter = mockHeadquarter2;
            mockHeadquarterService.getHeadquarter.mockResolvedValue(newHeadquarter);

            const request = { headquarterId: '2' };

            await availabilityService.modifyAvailability(1, 'MONDAY', '14:00', request);

            expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith('2');
            expect(mockDoctorService.updateDoctor).toHaveBeenCalledWith(mockDoctor);
            expect(availability.getHeadquarterId()).toBe(newHeadquarter.getId());
        });

        test("should not change availability headquarter if doctor does not work at the requested headquarter", async () => {
            const availability = new Availability('MONDAY', '14:00', '16:00', mockHeadquarter1.getId());
            mockDoctor.addAvailability(availability);

            mockDoctorService.getDoctor.mockResolvedValue(mockDoctor);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctor);
            mockDoctorService.doctorHasHeadquarter.mockReturnValue(false);

            const newHeadquarter = mockHeadquarter2;
            mockHeadquarterService.getHeadquarter.mockResolvedValue(newHeadquarter);

            const request = { headquarterId: '2' };

            await expect(
                availabilityService.modifyAvailability(1, 'MONDAY', '14:00', request)
            ).rejects.toThrow(BadRequestException);

            expect(mockHeadquarterService.getHeadquarter).toHaveBeenCalledWith('2');
            expect(mockDoctorService.updateDoctor).not.toHaveBeenCalled();
            expect(availability.getHeadquarterId()).toBe(mockHeadquarter1.getId());
        });
    });

    describe('deleteAvailability', () => {
        test("delete with correct params", async () => {
            mockDoctorService.getDoctor.mockResolvedValue(mockDoctorWithAvailability);
            mockDoctorService.updateDoctor.mockResolvedValue(mockDoctorWithAvailability);

            await availabilityService.deleteAvailability(mockDoctorWithAvailability.getId(), "MONDAY", "09:00");

            expect(mockDoctorService.updateDoctor).toHaveBeenCalled();
            expect(mockDoctorWithAvailability.getAvailabilities().length).toBe(1);
            expect(mockDoctorWithAvailability.getAvailabilities()[0].getStartTime()).toBe("22:00");
        });
    });
});

