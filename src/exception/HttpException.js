class HttpException extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}
class UnauthorizedException extends HttpException {
    constructor(message = "No autorizado") {
        super(message, 401);
    }
}

class ForbiddenException extends HttpException {
    constructor(message = "Acceso prohibido") {
        super(message, 403);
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

module.exports = { HttpException, NotFoundException, ConflictException, BadRequestException, UnauthorizedException, ForbiddenException }
