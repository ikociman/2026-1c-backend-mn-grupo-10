const { z } = require('zod');
const { appointmentStateEnum } = require('../domain/AppointmentState');

const deleteAppointmentSchema = z.object({
    reason: z.string()
});

const patchAppointmentSchema = z.object({
    state: appointmentStateEnum.optional(),
    patient: z.string().min(1).optional(),
    reason: z.string().optional(),
    dateHour: z.iso.datetime().optional(),
    confirmChange: z.boolean().optional(),
    rejectChange: z.boolean().optional()
}).refine((data) => !data.dateHour || data.reason, {
    message: "reason is required when changing dateHour",
    path: ["reason"]
}).refine((data) => !(data.confirmChange && data.rejectChange), {
    message: "Cannot confirm and reject at the same time",
    path: ["confirmChange"]
});

const getAppointmentsQuerySchema = z.object({
    doctorId: z.string().optional(),
    patientId: z.string().optional(),
    procedureId: z.string().optional(),
    startDate: z.iso.datetime().optional(),
    endDate: z.iso.datetime().optional(),
    state: appointmentStateEnum.optional()
}).refine((data) => !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate), {
    message: 'Start date must be before end date',
    path: ['endDate']
});

const postAppointmentSchema = z.object({
    doctorId: z.string().min(1),
    patientId: z.string().min(1),
    dateHour: z.iso.datetime(),
    headquarterId: z.string().min(1),
    procedureId: z.string().min(1)
}).refine((data) => new Date(data.dateHour) >= new Date(), {
    message: 'Start date must be in the future',
    path: ['dateHour']
});

const getAvailableAppointmentsSchema = z.object({
    procedureId: z.string().min(1),
    doctorId: z.string().min(1).optional(),
    headquarterId: z.string().min(1).optional(),
    dateRangeFrom: z.iso.datetime(),
    dateRangeTo: z.iso.datetime(),
}).refine((data) => new Date(data.dateRangeFrom) >= new Date(), {
    message: 'dateRangeFrom must be in the future',
    path: ['dateRangeFrom']
}).refine((data) => new Date(data.dateRangeFrom) <= new Date(data.dateRangeTo), {
    message: 'dateRangeFrom must be before dateRangeTo',
    path: ['dateRangeFrom']
})

module.exports = {
    patchAppointmentSchema,
    getAppointmentsQuerySchema,
    postAppointmentSchema,
    getAvailableAppointmentsSchema,
    deleteAppointmentSchema
};

