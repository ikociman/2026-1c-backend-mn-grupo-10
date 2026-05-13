const { z } = require('zod');

const NOTIFICATIONS_READ = "READ";
const NOTIFICATIONS_UNREAD = "UNREAD";

const notificationsStateEnum = z.enum([
    NOTIFICATIONS_READ,
    NOTIFICATIONS_UNREAD
]);

module.exports = {
    NOTIFICATIONS_READ,
    NOTIFICATIONS_UNREAD,
    notificationsStateEnum
}