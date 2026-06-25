const { z } = require('zod');

const getNotificationsQuerySchema = z.object({
    isUnread: z.enum(['true', 'false']).transform((val) => val === 'true').optional()
});

const validateNotificationBodySchemaUpdate = z.object({
    ids: z.array(
        z.string().min(1, "notification Id shouldn't be empty")
    ).min(1, "at least one Id must be send"),
    isUnread: z.boolean()
}).strict();

/*
export const validateNotificationParamsSchemaUpdate = z.object({
    ids: z.array(
        z.string().min(1, "notification Id shouldn't be empty")
    ).min(1, "at least one Id must be send")
});
*/

module.exports = {
    validateNotificationBodySchemaUpdate,
    getNotificationsQuerySchema
};
