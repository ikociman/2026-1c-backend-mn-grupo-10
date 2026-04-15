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

module.exports = {HttpException, NotFoundException}
