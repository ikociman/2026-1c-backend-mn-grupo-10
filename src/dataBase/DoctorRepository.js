const { NotFoundException, BadRequestException} = require("../exception/HttpException");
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
            doctorDoc.proceduresCodes ?? [],
            doctorDoc.headquartersIds ?? [],
            (doctorDoc.availabilities ?? []).map((availability) => this.mapAvailability(availability))
        );
    }

    serializeAvailability(availability) {
        return {
            weekDay: availability.weekDay,
            startTime: availability.startTime,
            endTime: availability.endTime,
            headquarterId: availability.headquarterId
        };
    }

    async getDoctorById(id) {
        const doctor = await this.model.findById(id).lean();
        if (!doctor) {
            throw new NotFoundException(`Doctor with id ${id} not found`);
        }
        return this.mapDoctor(doctor);
    }

    async getDoctors() {
        const doctors = await this.model.find().lean();
        if (!doctors) {
            throw new NotFoundException(`Doctors not found`);
        }
        return doctors.map(doctor => this.mapDoctor(doctor));
    }

    async getDoctorByUserId(userId) {
        const doctor = await this.model.findOne({ userId }).lean();
        if (!doctor) {
            throw new NotFoundException(`Doctor with userId ${userId} not found`);
        }
        return this.mapDoctor(doctor);
    }

    async getAllDoctors() {
        const doctors = await this.model.find().lean();
        return doctors.map((doctor) => this.mapDoctor(doctor));
    }

    async updateDoctor(doctor) {
        const updateData = {
            userId: doctor.userId,
            registration: doctor.registration,
            name: doctor.name,
            proceduresCodes: doctor.proceduresCodes,
            headquartersIds: doctor.headquartersIds,
            availabilities: doctor.availabilities.map((availability) => this.serializeAvailability(availability))
        };
        const doctorUpdated = await this.model.findByIdAndUpdate(
            doctor.id,
            updateData,
            { new: true }
        ).lean();
        if (!doctorUpdated) {
            throw new NotFoundException(`Doctor with id ${doctor.id} not found`);
        }
        return this.mapDoctor(doctorUpdated);
    }

    async getDoctorsByProcedure(procedureCode) {
        const doctors = await this.model.find({ proceduresCodes: { $in: [procedureCode] } }).lean();
        return doctors.map((doctor) => this.mapDoctor(doctor));
    }

    async saveDoctor(data) {
        try {

            const newDoctor = new DoctorModel({
                ...data
            });

            const savedDoc = await newDoctor.save({
                runValidators: true
            });

            return savedDoc._id;

        } catch (error) {
            if (error.code === 11000) {
                throw new BadRequestException("Doctor registration already in use");
            } else {
                throw new Error(error.message);
            }
        }
    }
}
module.exports = DoctorRepository
