const AuthService = require('../service/AuthService');

//TODO: agregar validacion con zod

class AuthController {
    constructor() {
        this.authService = AuthService.instance();
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            const loginData = await this.authService.login(email, password);

            res.json({
                message: 'Autenticación exitosa',
                data: loginData
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = AuthController;