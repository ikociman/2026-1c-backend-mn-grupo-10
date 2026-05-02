/** Short English phrases for plain-text log lines. */
const Events = Object.freeze({
    SERVER_LISTENING: 'Server started',

    ERROR_JSON_PARSE: 'Invalid JSON',
    ERROR_BAD_REQUEST: 'Bad request',
    ERROR_HTTP: 'Client error',
    ERROR_INTERNAL: 'Internal error',

    APPOINTMENT_CREATED: 'Appointment created',
    APPOINTMENT_UPDATED: 'Appointment updated',
    APPOINTMENT_CANCELLED: 'Appointment cancelled',
    APPOINTMENT_LOADED: 'Appointment loaded',

    AVAILABILITY_CREATED: 'Availability created',
    AVAILABILITY_MODIFIED: 'Availability updated',
    AVAILABILITY_DELETED: 'Availability deleted',

    REPOSITORY_APPOINTMENT_SAVED: 'Appointment saved',
    REPOSITORY_APPOINTMENT_UPDATED: 'Appointment row updated',
    REPOSITORY_DOCTOR_UPDATED: 'Doctor row updated',
});

module.exports = { Events };
