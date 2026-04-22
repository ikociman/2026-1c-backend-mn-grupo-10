const {z} = require("zod");

const TOTAL_COVERAGE = "TOTAL"
const PARTIAL_COVERAGE = "PARTIAL"
const NOT_COVERAGE = "NOT_COVERED"

const CoverageLevel = z.enum([TOTAL_COVERAGE, PARTIAL_COVERAGE, NOT_COVERAGE])


function coverageMultiplicator(coverageLevel) {
    switch (coverageLevel) {
        case "TOTAL":
            return 0;
        case "PARTIAL":
            return 0.5;
        case "NOT_COVERED":
            return 1;
        default:
            throw new Error("Invalid coverage level");
    }
}


module.exports = {CoverageLevel, coverageMultiplicator, NOT_COVERAGE, PARTIAL_COVERAGE, TOTAL_COVERAGE}

