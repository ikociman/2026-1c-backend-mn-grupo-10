const { describe, test, expect, beforeEach } = require('@jest/globals');
const HeadquarterService = require('../../src/service/HeadquearterService');
const Headquarter = require('../../src/domain/Headquarter');
const { NotFoundException } = require('../../src/exception/HttpException');

describe('HeadquarterService test', () => {
    let headquarterService;
    let mockHeadquarterRepository;
    let mockHeadquarter1;
    let mockHeadquarter2;

    beforeEach(() => {
        // Mock HeadquarterRepository
        mockHeadquarterRepository = {
            getHeadquarterById: jest.fn(),
            instance: jest.fn()
        };

        // Create service with mocked dependency
        headquarterService = new HeadquarterService({
            headquarterRepository: mockHeadquarterRepository
        });

        // Setup mock headquarters
        mockHeadquarter1 = new Headquarter(1, 'Sanatorio 123', 'Calle 123');
        mockHeadquarter2 = new Headquarter(2, 'Sanatorio 456', 'Calle 456');
    });

    describe('getHeadquarter', () => {
        test('should return headquarter when it exists', () => {
            const headquarterId = 1;
            mockHeadquarterRepository.getHeadquarterById.mockResolvedValue(mockHeadquarter1);

            return headquarterService.getHeadquarter(headquarterId)
                .then(result => {
                    expect(result).toBe(mockHeadquarter1);
                    expect(mockHeadquarterRepository.getHeadquarterById).toHaveBeenCalledWith(headquarterId);
                });
        });

        test('should return headquarter with correct properties', () => {
            mockHeadquarterRepository.getHeadquarterById.mockResolvedValue(mockHeadquarter1);

            return headquarterService.getHeadquarter(1)
                .then(result => {
                    expect(result.getId()).toBe(1);
                    expect(result.getName()).toBe('Sanatorio 123');
                    expect(result.getAddress()).toBe('Calle 123');
                });
        });

        test('should reject with NotFoundException when headquarter does not exist', () => {
            const headquarterId = 999;
            const error = new NotFoundException(`Headquarter with id ${headquarterId} not found`);
            mockHeadquarterRepository.getHeadquarterById.mockRejectedValue(error);

            return headquarterService.getHeadquarter(headquarterId)
                .catch(err => {
                    expect(err).toBeInstanceOf(NotFoundException);
                    expect(err.message).toContain('Headquarter with id');
                    expect(mockHeadquarterRepository.getHeadquarterById).toHaveBeenCalledWith(headquarterId);
                });
        });
    });


});

