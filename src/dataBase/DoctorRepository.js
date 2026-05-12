const { NotFoundException } = require("../exception/HttpException");
const DoctorModel = require("./model/DoctorDao");
const Doctor = require("../domain/Doctor");
const Availability = require("../domain/Availability");

class DoctorRepository {
        constructor() {
            this.model = DoctorModel;
        }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    mapAvailability(availability) {
        return new Availability(
            availability.weekDay,
            availability.startTime,
            availability.endTime,
            availability.headquarterId
        );
    }

    mapDoctor(doctorDoc) {
        return new Doctor(
            doctorDoc._id.toString(),
            doctorDoc.userId,
            doctorDoc.registration,
            doctorDoc.name,
            doctorDoc.proceduresIds ?? [],
            doctorDoc.headquartersIds ?? [],
            (doctorDoc.availabilities ?? []).map((availability) => this.mapAvailability(availability))
        );
    }

    serializeAvailability(availability) {
        return {
            weekDay: availability.getWeekDay(),
            startTime: availability.getStartTime(),
            endTime: availability.getEndTime(),
            headquarterId: availability.getHeadquarterId()
        };
    }

    async getDoctorById(id) {
        const doctor = await this.model.findById(id).lean();
        if (!doctor) {
            throw new NotFoundException(`Doctor with id ${id} not found`);
        }
        return this.mapDoctor(doctor);
    }


    async updateDoctor(doctor) {
        const updateData = {
            userId: doctor.getUserId(),
            registration: doctor.getRegistration(),
            name: doctor.getName(),
            proceduresIds: doctor.getProceduresIds(),
            headquartersIds: doctor.getHeadquartersIds(),
            availabilities: doctor.getAvailabilities().map((availability) => this.serializeAvailability(availability))
        };
        const doctorUpdated = await this.model.findByIdAndUpdate(
            doctor.getId(),
            updateData,
            { new: true }
        ).lean();
        if (!doctorUpdated) {
            throw new NotFoundException(`Doctor with id ${doctor.getId()} not found`);
        }
        return this.mapDoctor(doctorUpdated);
    }

    async getDoctorsByProcedure(procedureId) {
        const doctors = await this.model.find({ proceduresIds: { $in: [procedureId] } }).lean();
        return doctors.map((doctor) => this.mapDoctor(doctor));
    }

}
module.exports = DoctorRepository
