const { describe, test, expect, beforeEach } = require('@jest/globals');
const PatientService = require('../../src/service/PatientService');
const Patient = require('../../src/domain/Patient');
const { NotFoundException } = require('../../src/exception/HttpException');

describe('PatientService test', () => {
    let patientService;
    let mockPatientRepository;
    let mockPatient;

    beforeEach(() => {
        // Mock PatientRepository
        mockPatientRepository = {
            getPatientById: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependency
        patientService = new PatientService({
            userRepository: mockPatientRepository
        });

        // Setup mock patient
        mockPatient = new Patient(1, null, '12345678', 'John Doe', null);
    });

    describe('getPatient', () => {
        test('should return patient when it exists', () => {
            const patientId = 1;
            mockPatientRepository.getPatientById.mockResolvedValue(mockPatient);

            return patientService.getPatient(patientId)
                .then(result => {
                    expect(result.id).toBe(1);
                    expect(result.name).toBe('John Doe');
                    expect(mockPatientRepository.getPatientById).toHaveBeenCalledWith(patientId);
                });
        });

        test('should reject with NotFoundException when patient does not exist', () => {
            const patientId = 999;
            const error = new NotFoundException(`Patient with id ${patientId} not found`);
            mockPatientRepository.getPatientById.mockRejectedValue(error);

            return patientService.getPatient(patientId)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Patient with id');
                    expect(mockPatientRepository.getPatientById).toHaveBeenCalledWith(patientId);
                });
        });

        test('should pass patient id to repository', () => {
            const patientId = '5';
            mockPatientRepository.getPatientById.mockResolvedValue(mockPatient);

            return patientService.getPatient(patientId)
                .then(() => {
                    expect(mockPatientRepository.getPatientById).toHaveBeenCalledWith('5');
                });
        });

        test('should handle different patient data correctly', () => {
            const differentPatient = new Patient(2, null, '87654321', 'Jane Smith', null);
            mockPatientRepository.getPatientById.mockResolvedValue(differentPatient);

            return patientService.getPatient(2)
                .then(result => {
                    expect(result.id).toBe(2);
                    expect(result.name).toBe('Jane Smith');
                });
        });

        test('should propagate repository error', () => {
            const error = new Error('Database connection error');
            mockPatientRepository.getPatientById.mockRejectedValue(error);

            return patientService.getPatient(1)
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });
    });
});

