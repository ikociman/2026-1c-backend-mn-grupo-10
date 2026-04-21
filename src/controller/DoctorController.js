const DoctorService = require("../service/DoctorService");

class DoctorController {
    constructor({ doctorService = DoctorService.instance() } = {}) {
        this.doctorService = doctorService;
    }

    getDoctor(req, res, next) {
        const id = req.params.id;
        this.doctorService.getDoctor(id)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = DoctorController;

