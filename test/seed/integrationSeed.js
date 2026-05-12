const mongoose = require('mongoose');

const PatientRepository = require('../../src/dataBase/PatientRepository');
const HeadquarterRepository = require('../../src/dataBase/HeadquarterRepository');
const { AppointmentDao } = require('../../src/dataBase/model/AppointmentDao');
const DoctorDao = require('../../src/dataBase/model/DoctorDao');
const ProcedureDao = require('../../src/dataBase/model/ProcedureDAO');

async function seedIntegrationData() {
    await Promise.all([
        AppointmentDao.deleteMany({}),
        DoctorDao.deleteMany({}),
        ProcedureDao.deleteMany({})
    ]);

    const drJuanId = new mongoose.Types.ObjectId();
    const draMariaId = new mongoose.Types.ObjectId();
    const reservedAppointmentId = new mongoose.Types.ObjectId();
    const confirmedAppointmentId = new mongoose.Types.ObjectId();
    const doneAppointmentId = new mongoose.Types.ObjectId();
    const missingDoctorId = new mongoose.Types.ObjectId();
    const missingAppointmentId = new mongoose.Types.ObjectId();

    const patientRepository = PatientRepository.instance();
    const headquarterRepository = HeadquarterRepository.instance();

    const juanUserId = '1';
    const mariaUserId = '2';
    const headquarter1 = headquarterRepository.headquarters[0];
    const headquarter2 = headquarterRepository.headquarters[1];
    const sanatorio123Id = headquarter1.id;
    const sanatorio456Id = headquarter2.id;
    const cardiologyProcedureCode = 'CARD001';
    const dermatologyProcedureCode = 'DERM001';
    const orthopedicsProcedureCode = 'ORTHO001';
    const neurologyProcedureCode = 'NEURO001';
    const missingProcedureCode = 'NOPE001';

    const procedureSeed = [
        { code: cardiologyProcedureCode, name: 'Consulta Cardiologia', minutesDuration: 30, cost: 500 },
        { code: dermatologyProcedureCode, name: 'Consulta Dermatologia', minutesDuration: 30, cost: 400 },
        { code: orthopedicsProcedureCode, name: 'Consulta Ortopedia', minutesDuration: 45, cost: 600 },
        { code: neurologyProcedureCode, name: 'Consulta Neurologia', minutesDuration: 30, cost: 550 }
    ];
    await ProcedureDao.insertMany(procedureSeed);

    const doctorSeed = [
        {
            _id: drJuanId,
            userId: juanUserId,
            registration: 'MP-123456',
            name: 'Dr. Juan Perez',
            proceduresIds: [cardiologyProcedureCode],
            headquartersIds: [sanatorio123Id, sanatorio456Id],
            availabilities: [
                { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
            ]
        },
        {
            _id: draMariaId,
            userId: mariaUserId,
            registration: 'MP-654321',
            name: 'Dra. Maria Gomez',
            proceduresIds: [cardiologyProcedureCode],
            headquartersIds: [sanatorio123Id],
            availabilities: [
                { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
            ]
        }
    ];
    await DoctorDao.insertMany(doctorSeed);

    const patient1 = patientRepository.patients[0];
    const patient2 = patientRepository.patients[1];
    const procedure1 = procedureSeed[0];
    const procedure2 = procedureSeed[1];

    await AppointmentDao.insertMany([
        {
            _id: reservedAppointmentId,
            patient: { id: patient1.id, name: patient1.name },
            doctor: { id: drJuanId.toString(), name: 'Dr. Juan Perez', registration: 'MP-123456' },
            dateHour: new Date('2099-06-14T10:00:00.000Z'),
            duration: procedure1.minutesDuration,
            headquarter: { name: headquarter1.name, address: headquarter1.address },
            procedure: { code: procedure1.code, name: procedure1.name },
            state: 'RESERVED',
            historicalState: [],
            cost: procedure1.cost
        },
        {
            _id: confirmedAppointmentId,
            patient: { id: patient2.id, name: patient2.name },
            doctor: { id: draMariaId.toString(), name: 'Dra. Maria Gomez', registration: 'MP-654321' },
            dateHour: new Date('2099-06-21T12:00:00.000Z'),
            duration: procedure2.minutesDuration,
            headquarter: { name: headquarter1.name, address: headquarter1.address },
            procedure: { code: procedure2.code, name: procedure2.name },
            state: 'CONFIRMED',
            historicalState: [],
            cost: procedure2.cost
        },
        {
            _id: doneAppointmentId,
            patient: { id: patient1.id, name: patient1.name },
            doctor: { id: drJuanId.toString(), name: 'Dr. Juan Perez', registration: 'MP-123456' },
            dateHour: new Date('2000-01-01T10:00:00.000Z'),
            duration: procedure1.minutesDuration,
            headquarter: { name: headquarter1.name, address: headquarter1.address },
            procedure: { code: procedure1.code, name: procedure1.name },
            state: 'DONE',
            historicalState: [],
            cost: procedure1.cost
        }
    ]);

    return {
        drJuanId,
        draMariaId,
        reservedAppointmentId,
        confirmedAppointmentId,
        doneAppointmentId,
        missingDoctorId,
        missingAppointmentId,
        juanUserId,
        mariaUserId,
        headquarter1,
        headquarter2,
        sanatorio123Id,
        sanatorio456Id,
        cardiologyProcedureCode,
        dermatologyProcedureCode,
        orthopedicsProcedureCode,
        neurologyProcedureCode,
        missingProcedureCode
    };
}

module.exports = { seedIntegrationData };
