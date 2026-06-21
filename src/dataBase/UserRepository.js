const User = require('../dataBase/model/UserDAO');
const { NotFoundException } = require("../exception/HttpException");


class UserRepository {
    constructor() {
        this.model = User;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async findByEmail(email) {
        // Si no lo encuentra se maneja el error generico de mongo
        return await this.model.findOne({ email }).populate('profileId');
    }

    async findById(id) {
        const user = await this.model.findById(id);
        if (!user) {
            throw new NotFoundException(`El usuario con ID ${id} no existe.`);
        }
        return user;
    }

    async findByIdWithProfile(id) {
        const user = await this.model.findById(id)
            .select('-password') // No devuelve el hash en la respuesta
            .populate('profileId'); // completa en base a la coleccion correspondiente

        if (!user) {
            throw new NotFoundException(`El perfil para el usuario ${id} no fue encontrado.`);
        }
        return user;
    }
}
module.exports = UserRepository
