const {z} = require("zod");


const DAYS_OF_WEEK = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const WeekDay = z.enum(DAYS_OF_WEEK);

function getDayOfWeek(date) {
    const newDate = typeof date === 'string' ? new Date(date) : date;
    return DAYS_OF_WEEK[newDate.getDay()];
}

module.exports = {WeekDay, getDayOfWeek}
