const Doctor = require("../domain/Doctor");
const User = require("../domain/User");
const Headquarter = require("../domain/Headquarter");
const {NotFoundException} = require("../exception/HttpException");
const Availability = require("../domain/Availability");
const Procedure = require("../domain/Procedure");

class DoctorRepository {
        constructor() {
            const user = new User("1", "juan_perez", "password123");
            const procedure = new Procedure("1", "CONS001", "Consulta Cardiología", 30, 500);
            const hq1 = new Headquarter("1", "Sanatorio 123", "Calle 123");
            const hq2 = new Headquarter("2", "Sanatorio 456", "Calle 456");
            
            this.doctors = [
                new Doctor(
                    "1",
                    user,
                    "MP-123456",
                    "Dr. Juan Pérez",
                    [procedure],
                    [hq1, hq2],
                    [new Availability("MONDAY", "09:00", "17:00", hq1), new Availability("MONDAY", "22:00", "23:00", hq1)]
                ),
                new Doctor(
                    "2",
                    null,
                    "MP-654321",
                    "Dra. María Gómez",
                    [procedure],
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

    getDoctorsByProcedure(procedure) {
        return undefined;
    }

    /*
    esto es para guiarme
     async getProcedures() {
        try {
            const proceduresDocs = await ProcedureModel.find().lean();

            return proceduresDocs.map(doc => new Procedure(
                null,
                doc.code,
                doc.name,
                doc.minuteDuration,
                doc.cost
            ));
        } catch (error) {
            console.error("Error al obtener procedimientos de la DB:", error.message);
            throw new Error("Could not retrieve procedures");
        }
    }

     */

}
module.exports = DoctorRepository
