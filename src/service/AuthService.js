// service/AuthService.js
const bcrypt = require('bcrypt');
const UserRepository = require('../dataBase/UserRepository');
const { UnauthorizedException } = require('../exception/HttpException');
const { generateJwt } = require('../utils/jwtUtils');

class AuthService {
    constructor() {
        this.userRepository = UserRepository.instance();
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async login(email, password) {
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const token = generateJwt(user);

        return {
            token,
            user: { id: user.profileId._id, user_id: user.profileId.userId, email: user.email, role: user.role }
        };
    }
}

module.exports = AuthService;
