const { z } = require('zod');
const formatZodErrors = require("./zodFormatError");

const createProcedureSchema = z.object({

    code: z.string()
        .min(3, "Code must be at least 3 characters long")
        .max(10, "Code is too long"),
    name: z.string()
        .min(1, "Name is required"),
    minutesDuration: z.number()
        .int("Duration must be an integer")
        .positive("Duration must be greater than 0"),
    cost: z.number()
        .nonnegative("Cost cannot be negative")
});


const patchProcedureSchema = z.object({
    name: z.string()
        .min(1, "Name is required").optional(),
    minutesDuration: z.number()
        .int("Duration must be an integer")
        .positive("Duration must be greater than 0").optional(),
    cost: z.number()
        .nonnegative("Cost cannot be negative").optional()
});

module.exports = {
    createProcedureSchema,
    patchProcedureSchema
};