// service/AuthService.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserRepository = require('../dataBase/UserRepository');
const { UnauthorizedException } = require('../exception/HttpException');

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

        const payload = {
            id: user.profileId._id,
            userId: user.profileId.userId,
            role: user.role
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '1h'
        });

        return {
            token,
            user: { id: user.profileId._id, user_id: user.profileId.userId, email: user.email, role: user.role }
        };
    }
}

module.exports = AuthService;