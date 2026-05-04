const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const getNotificationsQuerySchema = z.object({
    state: notificationsStateEnum.optional()
});

const patchNotificationSchema = z.object({
    state: notificationsStateEnum
});

module.exports = {
    getNotificationsQuerySchema,
    patchNotificationSchema
};
