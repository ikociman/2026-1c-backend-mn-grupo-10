const { z } = require('zod');

const getSlotsQuerySchema = z.object({
    procedureCode: z.string(),
    doctorId: z.string().optional(),
    headquarterId: z.string().optional(),
    date: z.iso.date(),
}).refine((data) => new Date(data.date) >= new Date(), {
    message: 'date must be in the future',
    path: ['date']
});

module.exports = {
    getSlotsQuerySchema
};
