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
            getProcedureByCode: jest.fn(),
            getProcedures: jest.fn(),
            saveProcedure: jest.fn(),
            deleteProcedure: jest.fn(),
            updateProcedure: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependency
        procedureService = new ProcedureService({
            procedureRepository: mockProcedureRepository
        });

        // Setup mock procedure
        mockProcedure = new Procedure(1, 'ORTH001', 'General consultation', 30, 100);
    });

    describe('getProcedure', () => {
        test('should return procedure when it exists', () => {
            const procedureCode = "ORTH001";
            mockProcedureRepository.getProcedureByCode.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(procedureCode)
                .then(result => {
                    expect(result).toBe(mockProcedure);
                    expect(mockProcedureRepository.getProcedureByCode).toHaveBeenCalledWith(procedureCode);
                });
        });

        test('should reject with NotFoundException when procedure does not exist', () => {
            const procedureCode = "None";
            const error = new NotFoundException(`Procedure with id ${procedureCode} not found`);
            mockProcedureRepository.getProcedureByCode.mockRejectedValue(error);

            return procedureService.getProcedure(procedureCode)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Procedure with id');
                    expect(mockProcedureRepository.getProcedureByCode).toHaveBeenCalledWith(procedureCode);
                });
        });

        test('should pass procedure id to repository', () => { //TODO: revisar si corresponde
            const procedureCode = '7';
            mockProcedureRepository.getProcedureByCode.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(procedureCode)
                .then(() => {
                    expect(mockProcedureRepository.getProcedureByCode).toHaveBeenCalledWith('7');
                });
        });

        test('should handle different procedure data correctly', () => { //TODO: revisar si corresponde
            const differentProcedure = new Procedure(2, 'SRG', 'Surgery', 120, 5000);
            mockProcedureRepository.getProcedureByCode.mockResolvedValue(differentProcedure);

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
            mockProcedureRepository.getProcedureByCode.mockRejectedValue(error);

            return procedureService.getProcedure("RandomCode")
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });

        test('should handle numeric and string procedure IDs', () => { //TODO: revisar si corresponde
            mockProcedureRepository.getProcedureByCode.mockResolvedValue(mockProcedure);

            return procedureService.getProcedure(1)
                .then(() => {
                    expect(mockProcedureRepository.getProcedureByCode).toHaveBeenCalledWith(1);
                });
        });
    });

    describe('getProcedures', () => {
        test('should return a list of procedures based on filters', () => {
            const filters = { cost: 550 };
            const mockProceduresList = [mockProcedure];
            mockProcedureRepository.getProcedures.mockResolvedValue(mockProceduresList);

            return procedureService.getProcedures(filters)
                .then(result => {
                    expect(result).toBe(mockProceduresList);
                    expect(mockProcedureRepository.getProcedures).toHaveBeenCalledWith(filters);
                });
        });

        test('should pass empty filters object to repository if no filters are provided', () => {
            const filters = {};
            const mockProceduresList = [mockProcedure];
            mockProcedureRepository.getProcedures.mockResolvedValue(mockProceduresList);

            return procedureService.getProcedures(filters)
                .then(() => {
                    expect(mockProcedureRepository.getProcedures).toHaveBeenCalledWith(filters);
                });
        });

        test('should propagate repository error', () => {
            const error = new Error('Database connection error');
            mockProcedureRepository.getProcedures.mockRejectedValue(error);

            return procedureService.getProcedures({})
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });
    });

    describe('modifyProcedure', () => {
        test('should return updated procedure when modification is successful', () => {
            const procedureCode = "ORTH001";
            const updateData = { cost: 6000 };
            const updatedProcedure = { ...mockProcedure, ...updateData };

            mockProcedureRepository.updateProcedure.mockResolvedValue(updatedProcedure);

            return procedureService.modifyProcedure(procedureCode, updateData)
                .then(result => {
                    expect(result).toBe(updatedProcedure);
                    expect(mockProcedureRepository.updateProcedure).toHaveBeenCalledWith(procedureCode, updateData);
                });
        });

        test('should reject with NotFoundException when procedure to update does not exist', () => {
            const procedureCode = "None";
            const updateData = { cost: 6000 };
            const error = new NotFoundException(`Procedure with id ${procedureCode} not found`);

            mockProcedureRepository.updateProcedure.mockRejectedValue(error);

            return procedureService.modifyProcedure(procedureCode, updateData)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Procedure with id');
                    expect(mockProcedureRepository.updateProcedure).toHaveBeenCalledWith(procedureCode, updateData);
                });
        });

        test('should propagate repository error', () => {
            const error = new Error('Database connection error');
            mockProcedureRepository.updateProcedure.mockRejectedValue(error);

            return procedureService.modifyProcedure("ORTH001", { cost: 6000 })
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });
    });

    describe('deleteProcedure', () => {
        test('should resolve when procedure is successfully deleted', () => {
            const procedureCode = "ORTH001";
            mockProcedureRepository.deleteProcedure.mockResolvedValue(true);

            return procedureService.deleteProcedure(procedureCode)
                .then(result => {
                    expect(result).toBe(true); // O lo que devuelva tu repositorio (ej. un mensaje, o undefined)
                    expect(mockProcedureRepository.deleteProcedure).toHaveBeenCalledWith(procedureCode);
                });
        });

        test('should reject with NotFoundException when procedure to delete does not exist', () => {
            const procedureCode = "None";
            const error = new NotFoundException(`Procedure with id ${procedureCode} not found`);
            mockProcedureRepository.deleteProcedure.mockRejectedValue(error);

            return procedureService.deleteProcedure(procedureCode)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Procedure with id');
                    expect(mockProcedureRepository.deleteProcedure).toHaveBeenCalledWith(procedureCode);
                });
        });

        test('should propagate repository error', () => {
            const error = new Error('Database connection error');
            mockProcedureRepository.deleteProcedure.mockRejectedValue(error);

            return procedureService.deleteProcedure("ORTH001")
                .catch(err => {
                    expect(err.message).toBe('Database connection error');
                });
        });
    });

    describe('saveProcedure', () => {
        test('should return saved procedure when it is successfully created', () => {
            const procedureData = { code: 'NEW001', name: 'New Procedure', cost: 1000 };
            mockProcedureRepository.saveProcedure.mockResolvedValue(procedureData);

            return procedureService.saveProcedure(procedureData)
                .then(result => {
                    expect(result).toBe(procedureData);
                    expect(mockProcedureRepository.saveProcedure).toHaveBeenCalledWith(procedureData);
                });
        });

        test('should propagate repository error if saving fails', () => {
            const procedureData = { code: 'NEW001', name: 'New Procedure', cost: 1000 };
            const error = new Error('Validation error or database issue');
            mockProcedureRepository.saveProcedure.mockRejectedValue(error);

            return procedureService.saveProcedure(procedureData)
                .catch(err => {
                    expect(err.message).toBe('Validation error or database issue');
                });
        });
    });
});



