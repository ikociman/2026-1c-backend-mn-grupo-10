const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const getNotificationsQuerySchema = z.object({
    state: notificationsStateEnum.optional()
});

const validateNotificationBodySchemaUpdate = z.object({
    ids: z.array(
        z.string().min(1, "notification Id shouldn't be empty")
    ).min(1, "at least one Id must be send"),
    state: notificationsStateEnum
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
