class HttpException extends Error{
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

class NotFoundException extends HttpException {
    constructor(message) {
        super(message, 404);
    }
}

class ConflictException extends HttpException {
    constructor(message) {
        super(message, 409);
    }
}

class BadRequestException extends HttpException {
    constructor(message, errors = null) {
        super(message, 400);
        this.errors = errors;
    }
}

class ValidationException extends HttpException {
    constructor(message, errors = null) {
        super(message, 422);
        this.errors = errors;
    }
}

module.exports = {HttpException, NotFoundException, ConflictException, BadRequestException, ValidationException}
