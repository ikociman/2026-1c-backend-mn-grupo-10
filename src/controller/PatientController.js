const PatientService = require('../service/PatientService');

class PatientController {

    constructor({patientService = PatientService.instance()} = {}) {
        this.patientService = patientService;
    }

    static instance(){
        this._instance ||= new this();
        return this._instance;
    }

    getPatient(req, res, next) {
        const id = req.params.id;
        this.patientService.getPatient(id)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

}
module.exports = PatientController;