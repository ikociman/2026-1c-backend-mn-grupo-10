
const UserRepository = require('../dataBase/UserRepository');
const {NotFoundException} = require("../exception/HttpException");

class UserService {
    constructor({userRepository = UserRepository.instance()} = {}) {
        this.userRepository = userRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getUserById(userId) {
        await this.userRepository.getUserById(userId);
    }
}

module.exports = UserService;