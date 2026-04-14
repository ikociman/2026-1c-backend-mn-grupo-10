const Doctor = require("../domain/Doctor");
const User = require("../domain/User");
const Speciality = require("../domain/Speciality");
const Practice = require("../domain/Practice");

class DoctorRepository {
        constructor() {
            const user = new User("1", "juan_perez", "password123");
            const speciality = new Speciality("1", "Cardiología", 30, 500);
            const practice = new Practice("1", "CARD001", "Consulta Cardiología", 30, 500);
            
            this.doctors = [
                new Doctor(
                    "1",
                    user,
                    "MP-123456",
                    "Dr. Juan Pérez",
                    [speciality],
                    [practice],
                    ["Buenos Aires"],
                    []
                )
            ];
        }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctor(id){
            return this.doctors.find(doctor => doctor.id === id)
    }

    updateDoctor(doctor) {
        const index = this.doctors.findIndex(d => d.id === doctor.id);
        this.doctors[index] = doctor;
    }
}
module.exports = DoctorRepository