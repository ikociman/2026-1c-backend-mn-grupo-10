const { z } = require('zod');
const { appointmentStateEnum } = require('../domain/AppointmentState');

const patchAppointmentSchema = z.object({
    state: appointmentStateEnum.optional(),
    patient: z.string().min(1).optional(),
    reason: z.string().min(5).optional()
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

module.exports = {
    patchAppointmentSchema,
    getAppointmentsQuerySchema,
    postAppointmentSchema
};

