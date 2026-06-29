const { z } = require('zod');
const { appointmentStateEnum } = require('../domain/AppointmentState');

const deleteAppointmentSchema = z.object({
    reason: z.string()
});

const patchAppointmentSchema = z.object({
    state: appointmentStateEnum.optional(),
    reason: z.string(),
    dateHour: z.iso.datetime().optional()
}).refine((data) => !data.dateHour || data.reason, {
    message: "reason is required when changing dateHour",
    path: ["reason"]
}).refine((data) => !data.dateHour || new Date(data.dateHour) >= new Date(), {
    message: 'Start date must be in the future',
    path: ['dateHour']
});

const getAppointmentsQuerySchema = z.object({
    doctorId: z.string().optional(),
    patientId: z.string().optional(),
    headquarterId: z.string().optional(),
    procedureCode: z.string().optional(),
    startDate: z.iso.datetime().optional(),
    endDate: z.iso.datetime().optional(),
    state: appointmentStateEnum.optional(),
    search: z.string().optional(),
    sortDirection: z.enum(['asc', 'desc']).optional(),
    page: z.coerce.number().int().positive().optional(),
    pageSize: z.coerce.number().int().positive().optional()
}).refine((data) => !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate), {
    message: 'Start date must be before end date',
    path: ['endDate']
});

const postAppointmentSchema = z.object({
    doctorId: z.string(),
    dateHour: z.iso.datetime(),
    headquarterId: z.string(),
    procedureCode: z.string()
}).refine((data) => new Date(data.dateHour) >= new Date(), {
    message: 'Start date must be in the future',
    path: ['dateHour']
});

const postAppointmentsSchema = z.array(postAppointmentSchema).min(1);

module.exports = {
    patchAppointmentSchema,
    getAppointmentsQuerySchema,
    postAppointmentSchema,
    postAppointmentsSchema,
    deleteAppointmentSchema
};

