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


module.exports = {HttpException, NotFoundException, ConflictException}
