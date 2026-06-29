const mongoose = require('mongoose');

const { AppointmentDao } = require('../../src/dataBase/model/AppointmentDao');
const DoctorDao = require('../../src/dataBase/model/DoctorDao');
const HeadquarterDao = require('../../src/dataBase/model/HeadquarterDao');
const PatientDao = require('../../src/dataBase/model/PatientDao');
const ProcedureDao = require('../../src/dataBase/model/ProcedureDAO');
const NotificationsDAO = require('../../src/dataBase/model/NotificationsDAO');

async function seedIntegrationData() {
    await Promise.all([
        AppointmentDao.deleteMany({}),
        DoctorDao.deleteMany({}),
        HeadquarterDao.deleteMany({}),
        PatientDao.deleteMany({}),
        ProcedureDao.deleteMany({}),
        NotificationsDAO.deleteMany({})
    ]);

    const drJuanId = new mongoose.Types.ObjectId();
    const draMariaId = new mongoose.Types.ObjectId();
    const reservedAppointmentId = new mongoose.Types.ObjectId();
    const confirmedAppointmentId = new mongoose.Types.ObjectId();
    const doneAppointmentId = new mongoose.Types.ObjectId();
    const missingDoctorId = new mongoose.Types.ObjectId();
    const missingAppointmentId = new mongoose.Types.ObjectId();
    const missingHeadquarterId = new mongoose.Types.ObjectId();
    const missingPatientId = new mongoose.Types.ObjectId();

    const juanUserId = 'doctor-user-1';
    const mariaUserId = 'patient-user-2';
    const headquarter1Id = new mongoose.Types.ObjectId();
    const headquarter2Id = new mongoose.Types.ObjectId();
    const headquarter1 = {
        id: headquarter1Id.toString(),
        name: 'Sanatorio 123',
        address: 'Calle 123'
    };
    const headquarter2 = {
        id: headquarter2Id.toString(),
        name: 'Sanatorio 456',
        address: 'Calle 456'
    };
    const sanatorio123Id = headquarter1.id;
    const sanatorio456Id = headquarter2.id;
    const cardiologyProcedureCode = 'CARD001';
    const dermatologyProcedureCode = 'DERM001';
    const orthopedicsProcedureCode = 'ORTHO001';
    const neurologyProcedureCode = 'NEURO001';
    const missingProcedureCode = 'NOPE001';
    const patient1Id = new mongoose.Types.ObjectId();
    const patient2Id = new mongoose.Types.ObjectId();

    const procedureSeed = [
        { code: cardiologyProcedureCode, name: 'Consulta Cardiologia', minutesDuration: 30, cost: 500, imageUrl: 'https://example.com/cardiology.jpg' },
        { code: dermatologyProcedureCode, name: 'Consulta Dermatologia', minutesDuration: 30, cost: 400, imageUrl: 'https://example.com/dermatology.jpg' },
        { code: orthopedicsProcedureCode, name: 'Consulta Ortopedia', minutesDuration: 45, cost: 600, imageUrl: 'https://example.com/orthopedics.jpg' },
        { code: neurologyProcedureCode, name: 'Consulta Neurologia', minutesDuration: 30, cost: 550, imageUrl: 'https://example.com/neurology.jpg' }
    ];
    await HeadquarterDao.insertMany([
        { _id: headquarter1Id, name: headquarter1.name, address: headquarter1.address },
        { _id: headquarter2Id, name: headquarter2.name, address: headquarter2.address }
    ]);
    await ProcedureDao.insertMany(procedureSeed);

    const patient1UserId = 'patient-user-1';
    const patient2UserId = 'patient-user-2';

    const patient1 = {
        id: patient1Id.toString(),
        userId: patient1UserId,
        document: '12345678',
        name: 'Martin Lopez',
        healthInsurance: { id: '1', name: 'OSDE' },
        plan: {
            id: '1',
            name: 'Plan 200',
            procedureCoverages: [
                { procedureCode: cardiologyProcedureCode, level: 'TOTAL' }
            ]
        }
    };
    const patient2 = {
        id: patient2Id.toString(),
        userId: patient2UserId,
        document: '87654321',
        name: 'Carlos Garcia',
        healthInsurance: { id: '2', name: 'IOMA' },
        plan: {
            id: '2',
            name: 'Plan 300',
            procedureCoverages: [
                { procedureCode: dermatologyProcedureCode, level: 'PARTIAL' }
            ]
        }
    };
    await PatientDao.insertMany([
        {
            _id: patient1Id,
            userId: patient1.userId,
            document: patient1.document,
            name: patient1.name,
            healthInsurance: patient1.healthInsurance,
            plan: patient1.plan
        },
        {
            _id: patient2Id,
            userId: patient2.userId,
            document: patient2.document,
            name: patient2.name,
            healthInsurance: patient2.healthInsurance,
            plan: patient2.plan
        }
    ]);

    const doctorSeed = [
        {
            _id: drJuanId,
            userId: juanUserId,
            registration: 'MP-123456',
            name: 'Dr. Juan Perez',
            proceduresCodes: [cardiologyProcedureCode],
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
            proceduresCodes: [cardiologyProcedureCode],
            headquartersIds: [sanatorio123Id],
            availabilities: [
                { weekDay: 'MONDAY', startTime: '09:00', endTime: '17:00', headquarterId: sanatorio123Id },
                { weekDay: 'MONDAY', startTime: '22:00', endTime: '23:00', headquarterId: sanatorio123Id }
            ]
        }
    ];
    await DoctorDao.insertMany(doctorSeed);

    const notif1Id = new mongoose.Types.ObjectId();
    const notif2Id = new mongoose.Types.ObjectId();
    await NotificationsDAO.insertMany([
        { _id: notif1Id, receiverId: patient1UserId, state: 'UNREAD', message: 'Recordatorio de turno', procedureName: 'Cardiología', type: 'appointment_reminder' },
        { _id: notif2Id, receiverId: patient1UserId, state: 'READ', message: 'Tu turno fue confirmado', procedureName: null, type: 'general' }
    ]);

    const procedure1 = procedureSeed[0];
    const procedure2 = procedureSeed[1];

    await AppointmentDao.insertMany([
        {
            _id: reservedAppointmentId,
            patient: { id: patient1.id, userId: patient1UserId, document: patient1.document, name: patient1.name },
            doctor: { id: drJuanId.toString(), userId: juanUserId, name: 'Dr. Juan Perez', registration: 'MP-123456' },
            dateHour: new Date('2099-06-14T10:00:00.000Z'),
            duration: procedure1.minutesDuration,
            headquarter: { id: sanatorio123Id, name: headquarter1.name, address: headquarter1.address },
            procedure: { code: procedure1.code, name: procedure1.name },
            state: 'RESERVED',
            historicalState: [],
            cost: procedure1.cost
        },
        {
            _id: confirmedAppointmentId,
            patient: { id: patient2.id, userId: patient2UserId, document: patient2.document, name: patient2.name },
            doctor: { id: draMariaId.toString(), userId: mariaUserId, name: 'Dra. Maria Gomez', registration: 'MP-654321' },
            dateHour: new Date('2099-06-21T12:00:00.000Z'),
            duration: procedure2.minutesDuration,
            headquarter: { id: sanatorio123Id, name: headquarter1.name, address: headquarter1.address },
            procedure: { code: procedure2.code, name: procedure2.name },
            state: 'CONFIRMED',
            historicalState: [],
            cost: procedure2.cost
        },
        {
            _id: doneAppointmentId,
            patient: { id: patient1.id, userId: patient1UserId, document: patient1.document, name: patient1.name },
            doctor: { id: drJuanId.toString(), userId: juanUserId, name: 'Dr. Juan Perez', registration: 'MP-123456' },
            dateHour: new Date('2000-01-01T10:00:00.000Z'),
            duration: procedure1.minutesDuration,
            headquarter: { id: sanatorio123Id, name: headquarter1.name, address: headquarter1.address },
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
        missingHeadquarterId,
        missingPatientId,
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
        missingProcedureCode,
        patient1Id: patient1.id,
        patient2Id: patient2.id,
        patient1UserId,
        patient2UserId,
        notif1Id,
        notif2Id
    };
}

module.exports = { seedIntegrationData };
