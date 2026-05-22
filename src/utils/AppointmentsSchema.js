const { z } = require('zod');
const { appointmentStateEnum } = require('../domain/AppointmentState');

const deleteAppointmentSchema = z.object({
    reason: z.string()
});

const patchAppointmentSchema = z.object({
    state: appointmentStateEnum.optional(),
    reason: z.string(),
    dateHour: z.iso.datetime().optional(),
    confirmChange: z.boolean().optional()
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
    procedureCode: z.string().optional(),
    startDate: z.iso.datetime().optional(),
    endDate: z.iso.datetime().optional(),
    state: appointmentStateEnum.optional()
}).refine((data) => !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate), {
    message: 'Start date must be before end date',
    path: ['endDate']
});

const postAppointmentSchema = z.object({
    doctorId: z.string(),
    patientId: z.string(),
    dateHour: z.iso.datetime(),
    headquarterId: z.string(),
    procedureCode: z.string()
}).refine((data) => new Date(data.dateHour) >= new Date(), {
    message: 'Start date must be in the future',
    path: ['dateHour']
});

const getAvailableAppointmentsSchema = z.object({
    procedureCode: z.string(),
    doctorId: z.string().optional(),
    headquarterId: z.string().optional(),
    date: z.iso.date(),
}).refine((data) => new Date(data.date) >= new Date(), {
    message: 'date must be in the future',
    path: ['date']
})

module.exports = {
    patchAppointmentSchema,
    getAppointmentsQuerySchema,
    postAppointmentSchema,
    getAvailableAppointmentsSchema,
    deleteAppointmentSchema
};

