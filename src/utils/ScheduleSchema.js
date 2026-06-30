const { z } = require('zod');

const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getTomorrowLocalDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatLocalDate(tomorrow);
};

const getSlotsQuerySchema = z.object({
    procedureCode: z.string(),
    doctorId: z.string().optional(),
    headquarterId: z.string().optional(),
    date: z.iso.date(),
}).refine((data) => data.date >= getTomorrowLocalDate(), {
    message: 'date must be tomorrow or later',
    path: ['date']
});

module.exports = {
    getSlotsQuerySchema
};
