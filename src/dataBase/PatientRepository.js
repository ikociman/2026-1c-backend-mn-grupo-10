const {NotFoundException} = require("../exception/HttpException");
const Patient = require("../domain/Patient");
const User = require("../domain/User");
const HealthInsurance = require("../domain/HealthInsurance");
const Plan = require("../domain/Plan");
const Procedure = require("../domain/Procedure");
const ProcedureCoverage = require("../domain/ProcedureCoverage");

class PatientRepository {
    constructor() {
        const user1 = new User("1", "martin_lopez", "password123");
        const user2 = new User("2", "carlos_garcia", "password456");
        const healthInsurance1 = new HealthInsurance("1", "OSDE");
        const healthInsurance2 = new HealthInsurance("2", "IOMA");
        
        const procedure1 = new Procedure("1", "CARD001", "Consulta Cardiología", 30, 500);
        const procedure2 = new Procedure("2", "DERM001", "Consulta Dermatología", 30, 400);
        
        const coverage1 = new ProcedureCoverage(procedure1, "TOTAL");
        const coverage2 = new ProcedureCoverage(procedure2, "PARTIAL");
        
        const plan1 = new Plan("1", "Plan 200", [coverage1]);
        const plan2 = new Plan("2", "Plan 300", [coverage2]);

        this.patients = [
            new Patient("1", user1, "12345678", "Martín López", healthInsurance1, plan1),
            new Patient("2", user2, "87654321", "Carlos García", healthInsurance2, plan2)
        ]
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getPatientById(id){
        const patient = this.patients.find(patient => patient.id === id);
        if (patient) {
            return Promise.resolve(patient);
        }
        return Promise.reject(new NotFoundException(`Patient with id ${id} not found`));
    }
}
module.exports = PatientRepository
