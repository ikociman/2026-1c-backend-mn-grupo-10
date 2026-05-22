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
            code: 'P001'
        };

        mockProcedure2 = {
            code: 'P002'
        };

        // Setup mock procedure coverages
        mockProcedureCoverage1 = {
            procedureCode: 'P001',
            level: 'TOTAL'
        };

        mockProcedureCoverage2 = {
            procedureCode: 'P002',
            level: 'PARTIAL'
        };

        // Setup mock plan
        mockPlan = {
            procedureCoverages: [mockProcedureCoverage1, mockProcedureCoverage2]
        };
    });

    describe('getCoverageLevel', () => {
        test('should return coverage level when procedure is covered', () => {
            const coverageLevel = planService.getCoverageLevel(mockPlan, mockProcedure1);

            expect(coverageLevel).toBe('TOTAL');
        });

        test('should return different coverage levels for different procedures', () => {
            const coverageLevel1 = planService.getCoverageLevel(mockPlan, mockProcedure1);
            const coverageLevel2 = planService.getCoverageLevel(mockPlan, mockProcedure2);

            expect(coverageLevel1).toBe('TOTAL');
            expect(coverageLevel2).toBe('PARTIAL');
        });

        test('should return NOT_COVERED when procedure is not in plan', () => {
            const uncoveredProcedure = {
                code: 'P999'
            };

            const coverageLevel = planService.getCoverageLevel(mockPlan, uncoveredProcedure);

            expect(coverageLevel).toBe('NOT_COVERED');
        });

        test('should return NOT_COVERED when plan has no procedure coverages', () => {
            const emptyPlan = {
                procedureCoverages: []
            };

            const coverageLevel = planService.getCoverageLevel(emptyPlan, mockProcedure1);

            expect(coverageLevel).toBe('NOT_COVERED');
        });

        test('should handle null procedure coverages array gracefully', () => {
            const planWithNullCoverages = {
                procedureCoverages: null
            };

            const coverageLevel = planService.getCoverageLevel(planWithNullCoverages, mockProcedure1);

            expect(coverageLevel).toBe('NOT_COVERED');
        });

        test('should match procedure by ID correctly', () => {
            const targetProcedure = {
                code: 'P002'
            };

            const coverageLevel = planService.getCoverageLevel(mockPlan, targetProcedure);

            expect(coverageLevel).toBe('PARTIAL');
        });

        test('should return coverage level for first matching procedure', () => {
            const duplicateProcedureCoverage = {
                procedureCode: 'P001',
                level: 'PARTIAL'
            };

            const planWithDuplicate = {
                procedureCoverages: [mockProcedureCoverage1, duplicateProcedureCoverage]
            };

            const coverageLevel = planService.getCoverageLevel(planWithDuplicate, mockProcedure1);

            expect(coverageLevel).toBe('TOTAL');
        });
    });
});






