const { describe, test, expect, beforeEach } = require('@jest/globals');
const DoctorService = require('../../src/service/DoctorService');
const Doctor = require('../../src/domain/Doctor');
const Availability = require('../../src/domain/Availability.js');
const Headquarter = require('../../src/domain/Headquarter');
const { NotFoundException } = require('../../src/exception/HttpException');

describe('DoctorService test', () => {
    let doctorService;
    let mockDoctorRepository;
    let mockDoctor;
    let mockHeadquarter1;
    let mockHeadquarter2;
    let mockAvailability;
    let mockDoctorWithAvailability;

    beforeEach(() => {
        // Mock DoctorRepository
        mockDoctorRepository = {
            getDoctorById: jest.fn(),
            updateDoctor: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependency
        doctorService = new DoctorService({
            doctorRepository: mockDoctorRepository
        });

        // Setup mock headquarters
        mockHeadquarter1 = new Headquarter(1, 'HQ 1', 'Address 1');
        mockHeadquarter2 = new Headquarter(2, 'HQ 2', 'Address 2');

        // Setup mock doctor
        mockDoctor = new Doctor(1, null, '12345', 'Dr. Test', [], [], [mockHeadquarter1, mockHeadquarter2], []);

        mockAvailability = new Availability("MONDAY", "09:00", "17:00", mockHeadquarter1);
        mockDoctorWithAvailability = new Doctor(2, null, '6789', 'Dr. Test 2', [], [], [mockHeadquarter1, mockHeadquarter2], [mockAvailability, new Availability("MONDAY", "22:00", "23:00", mockHeadquarter1)]);
    });

    describe('getDoctor', () => {
        test('should return doctor when it exists', () => {
            const doctorId = 1;
            mockDoctorRepository.getDoctorById.mockResolvedValue(mockDoctor);

            return doctorService.getDoctor(doctorId)
                .then(result => {
                    expect(result).toBe(mockDoctor);
                    expect(mockDoctorRepository.getDoctorById).toHaveBeenCalledWith(doctorId);
                });
        });

        test('should reject with NotFoundException when doctor does not exist', () => {
            const doctorId = 999;
            const error = new NotFoundException(`Doctor with id ${doctorId} not found`);
            mockDoctorRepository.getDoctorById.mockRejectedValue(error);

            return doctorService.getDoctor(doctorId)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Doctor with id');
                    expect(mockDoctorRepository.getDoctorById).toHaveBeenCalledWith(doctorId);
                });
        });

        test('should pass doctor id to repository', () => {
            const doctorId = '5';
            mockDoctorRepository.getDoctorById.mockResolvedValue(mockDoctor);

            return doctorService.getDoctor(doctorId)
                .then(() => {
                    expect(mockDoctorRepository.getDoctorById).toHaveBeenCalledWith('5');
                });
        });
    });

    describe('updateDoctor', () => {
        test('should update doctor successfully', () => {
            const updatedDoctor = new Doctor(1, null, '12345', 'Dr. Updated', [], [], [mockHeadquarter1], []);
            mockDoctorRepository.updateDoctor.mockResolvedValue(updatedDoctor);

            return doctorService.updateDoctor(updatedDoctor)
                .then(result => {
                    expect(result).toBe(updatedDoctor);
                    expect(mockDoctorRepository.updateDoctor).toHaveBeenCalledWith(updatedDoctor);
                });
        });

        test('should reject with NotFoundException when doctor does not exist', () => {
            const nonExistentDoctor = new Doctor(999, null, '99999', 'Dr. Non-existent', [], [], [], []);
            const error = new NotFoundException(`Doctor with id ${nonExistentDoctor.id} not found`);
            mockDoctorRepository.updateDoctor.mockRejectedValue(error);

            return doctorService.updateDoctor(nonExistentDoctor)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(mockDoctorRepository.updateDoctor).toHaveBeenCalledWith(nonExistentDoctor);
                });
        });

        test('should return updated doctor with same id', () => {
            const updatedDoctor = new Doctor(1, null, '12345', 'Dr. Updated Name', [], [], [mockHeadquarter1, mockHeadquarter2], []);
            mockDoctorRepository.updateDoctor.mockResolvedValue(updatedDoctor);

            return doctorService.updateDoctor(updatedDoctor)
                .then(result => {
                    expect(result.getId()).toBe(1);
                    expect(result.getName()).toBe('Dr. Updated Name');
                });
        });
    });

    describe('doctorHasHeadquarter', () => {
        test('should return true when doctor has the headquarter', () => {
            const result = doctorService.doctorHasHeadquarter(mockDoctor, mockHeadquarter1);
            expect(result).toBe(true);
        });

        test('should return true when doctor has multiple headquarters including the one checked', () => {
            const result = doctorService.doctorHasHeadquarter(mockDoctor, mockHeadquarter2);
            expect(result).toBe(true);
        });

        test('should return false when doctor does not have the headquarter', () => {
            const invalidHeadquarter = new Headquarter(99, 'Invalid HQ', 'Invalid Address');
            const result = doctorService.doctorHasHeadquarter(mockDoctor, invalidHeadquarter);
            expect(result).toBe(false);
        });

        test('should return false when doctor has no headquarters', () => {
            const doctorWithoutHQ = new Doctor(2, null, '54321', 'Dr. No HQ', [], [], [], []);
            const result = doctorService.doctorHasHeadquarter(doctorWithoutHQ, mockHeadquarter1);
            expect(result).toBe(false);
        });


    });

    describe('deleteAvailability', () => {
        test("should delete availability and return the updated doctor", () => {

            mockDoctorRepository.updateDoctor.mockResolvedValue(mockDoctorWithAvailability);

            const domainSpy = jest.spyOn(mockDoctorWithAvailability, 'deleteAvailability');

            return doctorService.deleteAvailability(mockDoctorWithAvailability, mockAvailability)
                .then(result => {

                    expect(domainSpy).toHaveBeenCalledWith(mockAvailability);
                    expect(mockDoctorRepository.updateDoctor).toHaveBeenCalledWith(mockDoctorWithAvailability);
                    expect(result.getName()).toBe('Dr. Test 2');

                    domainSpy.mockRestore();
                });



        })
    });



});

