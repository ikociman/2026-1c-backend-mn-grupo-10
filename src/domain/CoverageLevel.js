const {z} = require("zod");

const CoverageLevel = z.enum(["TOTAL", "PARTIAL", "NOT_COVERED"])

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


module.exports = {CoverageLevel, coverageMultiplicator}

