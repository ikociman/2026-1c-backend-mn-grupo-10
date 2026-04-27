const { describe, test, expect, beforeEach } = require('@jest/globals');
const ProcedureService = require('../../src/service/ProcedureService');
const Procedure = require('../../src/domain/Procedure');
const { NotFoundException } = require('../../src/exception/HttpException');

describe('ProcedureService test', () => {
    let procedureService;
    let mockProcedureRepository;
    let mockProcedure;

    beforeEach(() => {
        // Mock ProcedureRepository
        mockProcedureRepository = {
            getProcedureById: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependency
        procedureService = new ProcedureService({
            procedureRepository: mockProcedureRepository
        });

        // Setup mock procedure
        mockProcedure = new Procedure(1, 'Consultation', 'General consultation', 30, 100);
    });

    describe('getProcedure', () => {
        test('should return procedure when it exists', () => {
            const procedureId = 1;
            mockProcedureRepository.getProcedureById.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(procedureId)
                .then(result => {
                    expect(result).toBe(mockProcedure);
                    expect(mockProcedureRepository.getProcedureById).toHaveBeenCalledWith(procedureId);
                });
        });

        test('should reject with NotFoundException when procedure does not exist', () => {
            const procedureId = 999;
            const error = new NotFoundException(`Procedure with id ${procedureId} not found`);
            mockProcedureRepository.getProcedureById.mockRejectedValue(error);

            return procedureService.getProcedure(procedureId)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Procedure with id');
                    expect(mockProcedureRepository.getProcedureById).toHaveBeenCalledWith(procedureId);
                });
        });

        test('should pass procedure id to repository', () => {
            const procedureId = '7';
            mockProcedureRepository.getProcedureById.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(procedureId)
                .then(() => {
                    expect(mockProcedureRepository.getProcedureById).toHaveBeenCalledWith('7');
                });
        });

        test('should handle different procedure data correctly', () => {
            const differentProcedure = new Procedure(2, 'SRG', 'Surgery', 120, 5000);
            mockProcedureRepository.getProcedureById.mockResolvedValue(differentProcedure);

            return procedureService.getProcedure(2)
                .then(result => {
                    expect(result.getId()).toBe(2);
                    expect(result.getCode()).toBe('SRG');
                    expect(result.getName()).toBe('Surgery');
                    expect(result.getMinutesDuration()).toBe(120);
                    expect(result.getCost()).toBe(5000);
                });
        });

        test('should propagate repository error', () => {
            const error = new Error('Database connection error');
            mockProcedureRepository.getProcedureById.mockRejectedValue(error);

            return procedureService.getProcedure(1)
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });

        test('should handle numeric and string procedure IDs', () => {
            mockProcedureRepository.getProcedureById.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(1)
                .then(() => {
                    expect(mockProcedureRepository.getProcedureById).toHaveBeenCalledWith(1);
                });
        });
    });
});



