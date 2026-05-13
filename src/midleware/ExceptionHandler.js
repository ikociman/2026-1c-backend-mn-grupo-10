const { HttpException, BadRequestException } = require("../exception/HttpException");

function exceptionHandler(error, _req, res, next) {

    if (error instanceof SyntaxError && 'body' in error) {
        return res.status(400).json({
            status: 400,
            message: 'Error parsing JSON',
        });
    }
    if (error instanceof BadRequestException) {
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
        const response = {
            status: error.status,
            message: error.message
        };
        if (error.errors && Array.isArray(error.errors)) {
            response.errors = error.errors;
        }
        return res.status(error.status).json(response);
    }

    if (error instanceof Error) {
        const response = {
            status: 500,
            message: 'Internal server error',
        };

        if (process.env.ENVIRONMENT !== "prod") {
            response.error = error.message;
        }

        return res.status(500).json(response);
    }

    return res.status(500).json(error);

}

module.exports = {
    exceptionHandler
};