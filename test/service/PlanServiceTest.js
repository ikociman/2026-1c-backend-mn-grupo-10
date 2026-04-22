const { describe, test, expect, beforeEach } = require('@jest/globals');
const PlanService = require('../../src/service/PlanService');

describe('PlanService test', () => {
    let planService;
    let mockPlan;
    let mockProcedure1;
    let mockProcedure2;
    let mockProcedureCoverage1;
    let mockProcedureCoverage2;

    beforeEach(() => {
        // Create service
        planService = new PlanService();

        // Setup mock procedures
        mockProcedure1 = {
            getId: jest.fn().mockReturnValue(1),
            getName: jest.fn().mockReturnValue('Consultation')
        };

        mockProcedure2 = {
            getId: jest.fn().mockReturnValue(2),
            getName: jest.fn().mockReturnValue('Surgery')
        };

        // Setup mock procedure coverages
        mockProcedureCoverage1 = {
            getProcedure: jest.fn().mockReturnValue(mockProcedure1),
            getLevel: jest.fn().mockReturnValue('TOTAL')
        };

        mockProcedureCoverage2 = {
            getProcedure: jest.fn().mockReturnValue(mockProcedure2),
            getLevel: jest.fn().mockReturnValue('PARTIAL')
        };

        // Setup mock plan
        mockPlan = {
            getProcedureCoverages: jest.fn().mockReturnValue([mockProcedureCoverage1, mockProcedureCoverage2])
        };
    });

    describe('getCoverageLevel', () => {
        test('should return coverage level when procedure is covered', () => {
            const coverageLevel = planService.getCoverageLevel(mockPlan, mockProcedure1);

            expect(coverageLevel).toBe('TOTAL');
            expect(mockPlan.getProcedureCoverages).toHaveBeenCalled();
            expect(mockProcedureCoverage1.getLevel).toHaveBeenCalled();
        });

        test('should return different coverage levels for different procedures', () => {
            const coverageLevel1 = planService.getCoverageLevel(mockPlan, mockProcedure1);
            const coverageLevel2 = planService.getCoverageLevel(mockPlan, mockProcedure2);

            expect(coverageLevel1).toBe('TOTAL');
            expect(coverageLevel2).toBe('PARTIAL');
        });

        test('should return NOT_COVERED when procedure is not in plan', () => {
            const uncoveredProcedure = {
                getId: jest.fn().mockReturnValue(999),
                getName: jest.fn().mockReturnValue('Uncovered Procedure')
            };

            const coverageLevel = planService.getCoverageLevel(mockPlan, uncoveredProcedure);

            expect(coverageLevel).toBe('NOT_COVERED');
        });

        test('should return NOT_COVERED when plan has no procedure coverages', () => {
            const emptyPlan = {
                getProcedureCoverages: jest.fn().mockReturnValue([])
            };

            const coverageLevel = planService.getCoverageLevel(emptyPlan, mockProcedure1);

            expect(coverageLevel).toBe('NOT_COVERED');
        });

        test('should handle null procedure coverages array gracefully', () => {
            const planWithNullCoverages = {
                getProcedureCoverages: jest.fn().mockReturnValue(null)
            };

            expect(() => {
                planService.getCoverageLevel(planWithNullCoverages, mockProcedure1);
            }).toThrow();
        });

        test('should match procedure by ID correctly', () => {
            const targetProcedure = {
                getId: jest.fn().mockReturnValue(2),
                getName: jest.fn().mockReturnValue('Surgery')
            };

            const coverageLevel = planService.getCoverageLevel(mockPlan, targetProcedure);

            expect(coverageLevel).toBe('PARTIAL');
            expect(targetProcedure.getId).toHaveBeenCalled();
        });

        test('should return coverage level for first matching procedure', () => {
            const duplicateProcedureCoverage = {
                getProcedure: jest.fn().mockReturnValue(mockProcedure1),
                getLevel: jest.fn().mockReturnValue('PARTIAL')
            };

            const planWithDuplicate = {
                getProcedureCoverages: jest.fn().mockReturnValue([mockProcedureCoverage1, duplicateProcedureCoverage])
            };

            const coverageLevel = planService.getCoverageLevel(planWithDuplicate, mockProcedure1);

            expect(coverageLevel).toBe('TOTAL');
        });
    });
});






