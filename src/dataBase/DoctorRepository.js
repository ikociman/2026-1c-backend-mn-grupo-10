const {NotFoundException} = require("../exception/HttpException");
const DoctorModel = require("./model/DoctorDao");

class DoctorRepository {
        constructor() {
            this.model = DoctorModel;
        }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getDoctorById(id){
        const doctor = await this.model.findById(id);
        if (!doctor) {
            throw new NotFoundException(`Doctor with id ${id} not found`);
        }
        return doctor
    }


    async updateDoctor(doctor) {
        const doctorUpdated = await this.model.findByIdAndUpdate(doctor.id, doctor, {new: true});
        if (!doctorUpdated) {
            throw new NotFoundException(`Doctor with id ${doctor.id} not found`);
        }
        return doctorUpdated;
    }

    async getDoctorsByProcedure(procedureId) {
        return this.model.find({proceduresIds: {$in: [procedureId]}});
    }

}
module.exports = DoctorRepository
