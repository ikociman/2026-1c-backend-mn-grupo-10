const { HttpException, BadRequestException } = require("../exception/HttpException");
const { createLogger, formatForLog } = require("../logging/logger");
const { Events } = require("../logging/events");

const fallbackLog = createLogger('ExceptionHandler');

function exceptionHandler(error, req, res, next) {
    const log = req.log || fallbackLog;

    if (error instanceof SyntaxError && 'body' in error) {
        log.warn(`${Events.ERROR_JSON_PARSE}: ${error.message} | ${formatForLog({ error })}`);
        return res.status(400).json({
            status: 400,
            message: 'Error parsing JSON',
        });
    }
    if (error instanceof BadRequestException) {
        log.warn(
            `${Events.ERROR_BAD_REQUEST}: ${error.message} | ${formatForLog({ status: error.status, errors: error.errors })}`,
        );
        const response = {
            status: error.status,
            message: error.message
        };
        if (error.errors && Array.isArray(error.errors)) {
            response.errors = error.errors;
        }
        return res.status(error.status).json(response);
    }
    if (error instanceof HttpException) {
        log.warn(
            `HTTP ${error.status}: ${error.message} | ${formatForLog({ status: error.status, message: error.message })}`,
        );
        return res.status(error.status).json({
            status: error.status,
            message: error.message
        });
    }
    if (error instanceof Error) {
        log.error(
            error,
            `${Events.ERROR_INTERNAL} | ${formatForLog({ method: req.method, query: req.query })}`,
        );
        return res.status(500).json({
            status: 500,
            message: 'Internal server error',
            error: error.message
        });
    }

    return next(error);
}

module.exports = {
    exceptionHandler
};
