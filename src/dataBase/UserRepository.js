const UserModel = require('../dataBase/model/UserDao');
const {NotFoundException} = require("../exception/HttpException");
const User = require("../domain/User");


class UserRepository {
    constructor() {
    this.model = UserModel
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }


    async getUserById(id) {
        const user = await this.model.findById(id).lean();
        if (!user) {
            throw new NotFoundException(`User with id ${id} not found`);
        }
        return this.mapUser(user);
    }

    mapUser(userDoc) {
        return new User(
            userDoc._id,
            userDoc.name,
            userDoc.password
        );
    }
}
module.exports = UserRepository;