const Doctor = require("../domain/Doctor");
const User = require("../domain/User");
const Speciality = require("../domain/Speciality");
const Practice = require("../domain/Practice");
const Headquarter = require("../domain/Headquarter");
const {NotFoundException} = require("../exception/HttpException");
const Availability = require("../domain/Availability");

class DoctorRepository {
        constructor() {
            const user = new User("1", "juan_perez", "password123");
            const speciality = new Speciality("1", "Cardiología", 30, 500);
            const practice = new Practice("1", "CARD001", "Consulta Cardiología", 30, 500);
            const hq1 = new Headquarter("1", "Sanatorio 123", "Calle 123");
            const hq2 = new Headquarter("2", "Sanatorio 456", "Calle 456");
            
            this.doctors = [
                new Doctor(
                    "1",
                    user,
                    "MP-123456",
                    "Dr. Juan Pérez",
                    [speciality],
                    [practice],
                    [hq1, hq2],
                    []
                ),
                new Doctor(
                    "2",
                    null,
                    "MP-654321",
                    "Dra. María Gómez",
                    [speciality],
                    [practice],
                    [hq1],
                    [new Availability("MONDAY", "09:00", "17:00", hq1), new Availability("MONDAY", "22:00", "23:00", hq1)]
                )
            ];
        }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctorById(id){
        const doctor = this.doctors.find(doctor => doctor.id === id);
        if (doctor) {
            return Promise.resolve(doctor);
        }
        return Promise.reject(new NotFoundException(`Doctor with id ${id} not found`));
    }
    

    updateDoctor(doctor) {
        const index = this.doctors.findIndex(d => d.id === doctor.id);
        if (index !== -1) {
            this.doctors[index] = doctor;
            return Promise.resolve(doctor);
        }
        return Promise.reject(new NotFoundException(`Doctor with id ${doctor.id} not found`));
    }
}
module.exports = DoctorRepository
