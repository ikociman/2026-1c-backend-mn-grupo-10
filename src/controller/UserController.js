// controller/UserController.js
const UserRepository = require('../dataBase/UserRepository');

class UserController {
    constructor() {
        this.userRepository = UserRepository.instance();
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getProfile(req, res, next) {
        try {
            const userId = req.user.userId;

            const userProfile = await this.userRepository.findByIdWithProfile(userId);

            res.json({
                message: "Perfil obtenido exitosamente",
                data: userProfile
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = UserController;