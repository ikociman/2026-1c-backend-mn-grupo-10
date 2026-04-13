const {z} = require("zod");

const WeekDay = z.enum(["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]);

module.exports = WeekDay;
