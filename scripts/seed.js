/**
 * SEED SCRIPT - Sweet Medical
 * Uso: node scripts/seed.js
 *
 * Limpia todas las colecciones y las rellena con datos de prueba.
 * Lee MONGO_URI del .env (misma que usa la app).
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// ── Modelos ────────────────────────────────────────────────────────────────────
const UserDAO       = require('../src/dataBase/model/UserDAO');
const DoctorDao     = require('../src/dataBase/model/DoctorDao');
const PatientDao    = require('../src/dataBase/model/PatientDao');
const HeadquarterDao = require('../src/dataBase/model/HeadquarterDao');
const ProcedureDAO  = require('../src/dataBase/model/ProcedureDAO');
const { AppointmentDao } = require('../src/dataBase/model/AppointmentDao');
const NotificationsDAO = require('../src/dataBase/model/NotificationsDAO');

// ── Constantes de dominio ──────────────────────────────────────────────────────
const { TOTAL_COVERAGE, PARTIAL_COVERAGE, NOT_COVERAGE } = require('../src/domain/CoverageLevel');
const {
  APPOINTMENT_STATE_RESERVED,
  APPOINTMENT_STATE_CONFIRMED,
  APPOINTMENT_STATE_CANCELED,
  APPOINTMENT_STATE_DONE,
} = require('../src/domain/AppointmentState');

const SALT_ROUNDS = 10;

// ── Helpers ────────────────────────────────────────────────────────────────────
const hash = (pw) => bcrypt.hash(pw, SALT_ROUNDS);

function futureDate(daysFromNow, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
}

function pastDate(daysAgo, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
}

// ═══════════════════════════════════════════════════════════════════════════════
async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅  Conectado a MongoDB:', mongoose.connection.name);

  // ── Limpiar colecciones ──────────────────────────────────────────────────────
  await Promise.all([
    UserDAO.deleteMany({}),
    DoctorDao.deleteMany({}),
    PatientDao.deleteMany({}),
    HeadquarterDao.deleteMany({}),
    ProcedureDAO.deleteMany({}),
    AppointmentDao.deleteMany({}),
    NotificationsDAO.deleteMany({}),
  ]);
  console.log('🗑️   Colecciones limpiadas');

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. PROCEDURES
  // ═══════════════════════════════════════════════════════════════════════════
  const procedures = await ProcedureDAO.insertMany([
    { code: 'CONS-CLIN', name: 'Consulta Clínica General',      minutesDuration: 30,  cost: 8000,  imageUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=400&h=280&fit=crop' },
    { code: 'CONS-CARD', name: 'Consulta Cardiológica',         minutesDuration: 45,  cost: 12000, imageUrl: 'https://cardiovaschn.com/wp-content/uploads/2021/08/servicios_cardiologia.jpg' },
    { code: 'CONS-DERM', name: 'Consulta Dermatológica',        minutesDuration: 30,  cost: 10000, imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=280&fit=crop' },
    { code: 'CONS-NEUR', name: 'Consulta Neurológica',          minutesDuration: 45,  cost: 14000, imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=280&fit=crop' },
    { code: 'CONS-OFTAL', name: 'Consulta Oftalmológica',       minutesDuration: 30,  cost: 9000,  imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=280&fit=crop' },
    { code: 'ECG',       name: 'Electrocardiograma',            minutesDuration: 20,  cost: 6000,  imageUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=280&fit=crop' },
    { code: 'ECO-ABD',   name: 'Ecografía Abdominal',           minutesDuration: 30,  cost: 15000, imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400&h=280&fit=crop' },
    { code: 'RX-TORAX',  name: 'Radiografía de Tórax',          minutesDuration: 15,  cost: 5000,  imageUrl: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=400&h=280&fit=crop' },
  ]);

  const byCode = Object.fromEntries(procedures.map(p => [p.code, p]));
  console.log(`📋  ${procedures.length} procedimientos creados`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. HEADQUARTERS
  // ═══════════════════════════════════════════════════════════════════════════
  const headquarters = await HeadquarterDao.insertMany([
    { name: 'Centro Médico Palermo',    address: 'Av. Santa Fe 3500, Buenos Aires' },
    { name: 'Clínica del Sur',          address: 'Av. Rivadavia 8200, Buenos Aires' },
    { name: 'Sanatorio Norte',          address: 'Av. Cabildo 1200, Buenos Aires'   },
    { name: 'Hospital Central Belgrano', address: 'Arcos 2600, Buenos Aires'        },
  ]);

  const [hqPalermo, hqSur, hqNorte, hqBelgrano] = headquarters;
  console.log(`🏥  ${headquarters.length} sedes creadas`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. DOCTORS  (User + Doctor profile)
  // ═══════════════════════════════════════════════════════════════════════════

  // Reservamos ObjectIds para poder enlazar User ↔ Doctor
  const doctorProfileIds = Array.from({ length: 4 }, () => new mongoose.Types.ObjectId());
  const doctorUserIds    = Array.from({ length: 4 }, () => new mongoose.Types.ObjectId());

  const doctorPasswords = await Promise.all([
    hash('Doctor123!'),
    hash('Doctor456!'),
    hash('Doctor789!'),
    hash('DoctorABC!'),
  ]);

  // Usuarios
  const doctorUsers = await UserDAO.insertMany([
    { _id: doctorUserIds[0], email: 'garcia@sweetmedical.com',   password: doctorPasswords[0], role: 'Doctor', profileId: doctorProfileIds[0] },
    { _id: doctorUserIds[1], email: 'lopez@sweetmedical.com',    password: doctorPasswords[1], role: 'Doctor', profileId: doctorProfileIds[1] },
    { _id: doctorUserIds[2], email: 'martinez@sweetmedical.com', password: doctorPasswords[2], role: 'Doctor', profileId: doctorProfileIds[2] },
    { _id: doctorUserIds[3], email: 'rodriguez@sweetmedical.com',password: doctorPasswords[3], role: 'Doctor', profileId: doctorProfileIds[3] },
  ]);

  // Perfiles de médico
  const doctors = await DoctorDao.insertMany([
    {
      _id: doctorProfileIds[0],
      userId: doctorUserIds[0].toString(),
      registration: 'MN-45231',
      name: 'Dr. Carlos García',
      proceduresCodes: ['CONS-CLIN', 'ECG', 'RX-TORAX'],
      headquartersIds: [hqPalermo._id.toString(), hqNorte._id.toString()],
      availabilities: [
        { weekDay: 'MONDAY',    startTime: '08:00', endTime: '13:00', headquarterId: hqPalermo._id.toString() },
        { weekDay: 'WEDNESDAY', startTime: '08:00', endTime: '13:00', headquarterId: hqPalermo._id.toString() },
        { weekDay: 'FRIDAY',    startTime: '14:00', endTime: '18:00', headquarterId: hqNorte._id.toString()   },
      ],
    },
    {
      _id: doctorProfileIds[1],
      userId: doctorUserIds[1].toString(),
      registration: 'MN-38712',
      name: 'Dra. Ana López',
      proceduresCodes: ['CONS-CARD', 'ECG', 'ECO-ABD'],
      headquartersIds: [hqSur._id.toString(), hqBelgrano._id.toString()],
      availabilities: [
        { weekDay: 'TUESDAY',   startTime: '09:00', endTime: '14:00', headquarterId: hqSur._id.toString()      },
        { weekDay: 'THURSDAY',  startTime: '09:00', endTime: '14:00', headquarterId: hqSur._id.toString()      },
        { weekDay: 'FRIDAY',    startTime: '08:00', endTime: '12:00', headquarterId: hqBelgrano._id.toString() },
      ],
    },
    {
      _id: doctorProfileIds[2],
      userId: doctorUserIds[2].toString(),
      registration: 'MN-52109',
      name: 'Dr. Luis Martínez',
      proceduresCodes: ['CONS-DERM', 'CONS-NEUR'],
      headquartersIds: [hqNorte._id.toString()],
      availabilities: [
        { weekDay: 'MONDAY',    startTime: '10:00', endTime: '16:00', headquarterId: hqNorte._id.toString() },
        { weekDay: 'WEDNESDAY', startTime: '10:00', endTime: '16:00', headquarterId: hqNorte._id.toString() },
        { weekDay: 'FRIDAY',    startTime: '10:00', endTime: '14:00', headquarterId: hqNorte._id.toString() },
      ],
    },
    {
      _id: doctorProfileIds[3],
      userId: doctorUserIds[3].toString(),
      registration: 'MN-61034',
      name: 'Dra. Sofía Rodríguez',
      proceduresCodes: ['CONS-OFTAL', 'CONS-NEUR', 'ECO-ABD'],
      headquartersIds: [hqPalermo._id.toString(), hqBelgrano._id.toString()],
      availabilities: [
        { weekDay: 'TUESDAY',   startTime: '13:00', endTime: '18:00', headquarterId: hqPalermo._id.toString()  },
        { weekDay: 'THURSDAY',  startTime: '13:00', endTime: '18:00', headquarterId: hqPalermo._id.toString()  },
        { weekDay: 'SATURDAY',  startTime: '09:00', endTime: '13:00', headquarterId: hqBelgrano._id.toString() },
      ],
    },
  ]);

  console.log(`👨‍⚕️  ${doctors.length} médicos creados`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. PATIENTS  (User + Patient profile)
  // ═══════════════════════════════════════════════════════════════════════════

  const patientProfileIds = Array.from({ length: 5 }, () => new mongoose.Types.ObjectId());
  const patientUserIds    = Array.from({ length: 5 }, () => new mongoose.Types.ObjectId());

  const patientPasswords = await Promise.all([
    hash('Paciente123!'),
    hash('Paciente456!'),
    hash('Paciente789!'),
    hash('PacienteABC!'),
    hash('PacienteDEF!'),
  ]);

  await UserDAO.insertMany([
    { _id: patientUserIds[0], email: 'juan.perez@gmail.com',    password: patientPasswords[0], role: 'Patient', profileId: patientProfileIds[0] },
    { _id: patientUserIds[1], email: 'maria.gomez@gmail.com',   password: patientPasswords[1], role: 'Patient', profileId: patientProfileIds[1] },
    { _id: patientUserIds[2], email: 'pedro.diaz@gmail.com',    password: patientPasswords[2], role: 'Patient', profileId: patientProfileIds[2] },
    { _id: patientUserIds[3], email: 'laura.torres@gmail.com',  password: patientPasswords[3], role: 'Patient', profileId: patientProfileIds[3] },
    { _id: patientUserIds[4], email: 'carlos.vega@gmail.com',   password: patientPasswords[4], role: 'Patient', profileId: patientProfileIds[4] },
  ]);

  //  Obras sociales y planes con coberturas variadas
  const osOSDE = { id: 'osde-001', name: 'OSDE' };
  const osMedicus = { id: 'medicus-001', name: 'Medicus' };
  const osSwiss = { id: 'swiss-001', name: 'Swiss Medical' };

  const patients = await PatientDao.insertMany([
    {
      _id: patientProfileIds[0],
      userId: patientUserIds[0].toString(),
      document: '30123456',
      name: 'Juan Pérez',
      healthInsurance: osOSDE,
      plan: {
        id: 'osde-plan-210',
        name: 'OSDE 210',
        procedureCoverages: [
          { procedureCode: 'CONS-CLIN',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-CARD',  level: TOTAL_COVERAGE   },
          { procedureCode: 'ECG',        level: TOTAL_COVERAGE   },
          { procedureCode: 'RX-TORAX',   level: PARTIAL_COVERAGE },
          { procedureCode: 'ECO-ABD',    level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-DERM',  level: NOT_COVERAGE     },
          { procedureCode: 'CONS-NEUR',  level: NOT_COVERAGE     },
          { procedureCode: 'CONS-OFTAL', level: PARTIAL_COVERAGE },
        ],
      },
    },
    {
      _id: patientProfileIds[1],
      userId: patientUserIds[1].toString(),
      document: '27654321',
      name: 'María Gómez',
      healthInsurance: osMedicus,
      plan: {
        id: 'medicus-gold',
        name: 'Medicus Gold',
        procedureCoverages: [
          { procedureCode: 'CONS-CLIN',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-CARD',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-DERM',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-NEUR',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-OFTAL', level: TOTAL_COVERAGE   },
          { procedureCode: 'ECG',        level: TOTAL_COVERAGE   },
          { procedureCode: 'ECO-ABD',    level: PARTIAL_COVERAGE },
          { procedureCode: 'RX-TORAX',   level: TOTAL_COVERAGE   },
        ],
      },
    },
    {
      _id: patientProfileIds[2],
      userId: patientUserIds[2].toString(),
      document: '33987654',
      name: 'Pedro Díaz',
      healthInsurance: osSwiss,
      plan: {
        id: 'swiss-classic',
        name: 'Swiss Medical Classic',
        procedureCoverages: [
          { procedureCode: 'CONS-CLIN',  level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-CARD',  level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-DERM',  level: NOT_COVERAGE     },
          { procedureCode: 'CONS-NEUR',  level: NOT_COVERAGE     },
          { procedureCode: 'CONS-OFTAL', level: NOT_COVERAGE     },
          { procedureCode: 'ECG',        level: PARTIAL_COVERAGE },
          { procedureCode: 'ECO-ABD',    level: NOT_COVERAGE     },
          { procedureCode: 'RX-TORAX',   level: PARTIAL_COVERAGE },
        ],
      },
    },
    {
      _id: patientProfileIds[3],
      userId: patientUserIds[3].toString(),
      document: '25112233',
      name: 'Laura Torres',
      healthInsurance: osOSDE,
      plan: {
        id: 'osde-plan-310',
        name: 'OSDE 310',
        procedureCoverages: [
          { procedureCode: 'CONS-CLIN',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-CARD',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-DERM',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-NEUR',  level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-OFTAL', level: TOTAL_COVERAGE   },
          { procedureCode: 'ECG',        level: TOTAL_COVERAGE   },
          { procedureCode: 'ECO-ABD',    level: TOTAL_COVERAGE   },
          { procedureCode: 'RX-TORAX',   level: TOTAL_COVERAGE   },
        ],
      },
    },
    {
      _id: patientProfileIds[4],
      userId: patientUserIds[4].toString(),
      document: '28445566',
      name: 'Carlos Vega',
      healthInsurance: osMedicus,
      plan: {
        id: 'medicus-silver',
        name: 'Medicus Silver',
        procedureCoverages: [
          { procedureCode: 'CONS-CLIN',  level: TOTAL_COVERAGE   },
          { procedureCode: 'CONS-CARD',  level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-DERM',  level: PARTIAL_COVERAGE },
          { procedureCode: 'CONS-NEUR',  level: NOT_COVERAGE     },
          { procedureCode: 'CONS-OFTAL', level: PARTIAL_COVERAGE },
          { procedureCode: 'ECG',        level: TOTAL_COVERAGE   },
          { procedureCode: 'ECO-ABD',    level: PARTIAL_COVERAGE },
          { procedureCode: 'RX-TORAX',   level: TOTAL_COVERAGE   },
        ],
      },
    },
  ]);

  console.log(`🧑‍🤝‍🧑  ${patients.length} pacientes creados`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. APPOINTMENTS
  // Cubre todos los estados: RESERVED, CONFIRMED, CANCELED, DONE, AWAITING
  // ═══════════════════════════════════════════════════════════════════════════

  // Snapshots embebidos (desnormalizados como espera el schema)
  const snapDoc = (d, uid) => ({ id: d._id.toString(), userId: uid.toString(), name: d.name, registration: d.registration });
  const snapPat = (p, uid) => ({ id: p._id.toString(), userId: uid.toString(), document: p.document, name: p.name });
  const snapHq  = (hq)     => ({ id: hq._id.toString(), name: hq.name, address: hq.address });
  const snapProc = (p)     => ({ code: p.code, name: p.name });

  // Cost helpers (cobertura simplificada para el seed)
  const costFor = (proc, level) => {
    if (level === TOTAL_COVERAGE)   return 0;
    if (level === PARTIAL_COVERAGE) return proc.cost * 0.5;
    return proc.cost;
  };

  // Referencias rápidas
  const [doc0, doc1, doc2, doc3] = doctors;
  const [pat0, pat1, pat2, pat3, pat4] = patients;
  const [uid0, uid1, uid2, uid3] = doctorUserIds;
  const [puid0, puid1, puid2, puid3, puid4] = patientUserIds;

  const appointments = await AppointmentDao.insertMany([

    // ── PASADOS (DONE) ───────────────────────────────────────────────────────
    {
      patient: snapPat(pat0, puid0),
      doctor:  snapDoc(doc0, uid0),
      dateHour: pastDate(14, 9, 0),
      duration: 30,
      headquarter: snapHq(hqPalermo),
      procedure: snapProc(byCode['CONS-CLIN']),
      state: APPOINTMENT_STATE_DONE,
      historicalState: [
        { dateHour: pastDate(16), state: APPOINTMENT_STATE_RESERVED,  reason: 'Creación del turno' },
        { dateHour: pastDate(15), state: APPOINTMENT_STATE_CONFIRMED,  reason: 'Confirmado por médico' },
        { dateHour: pastDate(14, 10), state: APPOINTMENT_STATE_DONE,  reason: 'Turno realizado' },
      ],
      cost: costFor(byCode['CONS-CLIN'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat1, puid1),
      doctor:  snapDoc(doc1, uid1),
      dateHour: pastDate(7, 10, 0),
      duration: 45,
      headquarter: snapHq(hqSur),
      procedure: snapProc(byCode['CONS-CARD']),
      state: APPOINTMENT_STATE_DONE,
      historicalState: [
        { dateHour: pastDate(9), state: APPOINTMENT_STATE_RESERVED,  reason: 'Creación' },
        { dateHour: pastDate(8), state: APPOINTMENT_STATE_CONFIRMED, reason: 'Confirmado' },
        { dateHour: pastDate(7, 11), state: APPOINTMENT_STATE_DONE,  reason: 'Realizado' },
      ],
      cost: costFor(byCode['CONS-CARD'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat2, puid2),
      doctor:  snapDoc(doc0, uid0),
      dateHour: pastDate(3, 8, 30),
      duration: 15,
      headquarter: snapHq(hqPalermo),
      procedure: snapProc(byCode['RX-TORAX']),
      state: APPOINTMENT_STATE_DONE,
      historicalState: [
        { dateHour: pastDate(5), state: APPOINTMENT_STATE_RESERVED, reason: 'Creación' },
        { dateHour: pastDate(3, 9), state: APPOINTMENT_STATE_DONE,  reason: 'Realizado' },
      ],
      cost: costFor(byCode['RX-TORAX'], PARTIAL_COVERAGE),
    },

    // ── PASADOS (CANCELED) ───────────────────────────────────────────────────
    {
      patient: snapPat(pat3, puid3),
      doctor:  snapDoc(doc2, uid2),
      dateHour: pastDate(5, 11, 0),
      duration: 30,
      headquarter: snapHq(hqNorte),
      procedure: snapProc(byCode['CONS-DERM']),
      state: APPOINTMENT_STATE_CANCELED,
      historicalState: [
        { dateHour: pastDate(7), state: APPOINTMENT_STATE_RESERVED,  reason: 'Creación' },
        { dateHour: pastDate(6), state: APPOINTMENT_STATE_CANCELED,  reason: 'El paciente no pudo asistir' },
      ],
      cost: costFor(byCode['CONS-DERM'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat4, puid4),
      doctor:  snapDoc(doc1, uid1),
      dateHour: pastDate(10, 9, 30),
      duration: 45,
      headquarter: snapHq(hqSur),
      procedure: snapProc(byCode['ECG']),
      state: APPOINTMENT_STATE_CANCELED,
      historicalState: [
        { dateHour: pastDate(12), state: APPOINTMENT_STATE_RESERVED,  reason: 'Creación' },
        { dateHour: pastDate(11), state: APPOINTMENT_STATE_CANCELED,  reason: 'Médico canceló por urgencia' },
      ],
      cost: costFor(byCode['ECG'], TOTAL_COVERAGE),
    },

    // ── FUTUROS (RESERVED) ───────────────────────────────────────────────────
    {
      patient: snapPat(pat0, puid0),
      doctor:  snapDoc(doc1, uid1),
      dateHour: futureDate(3, 9, 0),
      duration: 45,
      headquarter: snapHq(hqSur),
      procedure: snapProc(byCode['CONS-CARD']),
      state: APPOINTMENT_STATE_RESERVED,
      historicalState: [
        { dateHour: new Date(), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial' },
      ],
      cost: costFor(byCode['CONS-CARD'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat1, puid1),
      doctor:  snapDoc(doc0, uid0),
      dateHour: futureDate(5, 8, 0),
      duration: 30,
      headquarter: snapHq(hqPalermo),
      procedure: snapProc(byCode['CONS-CLIN']),
      state: APPOINTMENT_STATE_RESERVED,
      historicalState: [
        { dateHour: new Date(), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial' },
      ],
      cost: costFor(byCode['CONS-CLIN'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat2, puid2),
      doctor:  snapDoc(doc3, uid3),
      dateHour: futureDate(7, 13, 0),
      duration: 30,
      headquarter: snapHq(hqPalermo),
      procedure: snapProc(byCode['CONS-OFTAL']),
      state: APPOINTMENT_STATE_RESERVED,
      historicalState: [
        { dateHour: new Date(), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial' },
      ],
      cost: costFor(byCode['CONS-OFTAL'], NOT_COVERAGE),
    },

    // ── FUTUROS (CONFIRMED) ──────────────────────────────────────────────────
    {
      patient: snapPat(pat3, puid3),
      doctor:  snapDoc(doc2, uid2),
      dateHour: futureDate(2, 10, 0),
      duration: 45,
      headquarter: snapHq(hqNorte),
      procedure: snapProc(byCode['CONS-NEUR']),
      state: APPOINTMENT_STATE_CONFIRMED,
      historicalState: [
        { dateHour: pastDate(1), state: APPOINTMENT_STATE_RESERVED,  reason: 'Reserva inicial' },
        { dateHour: new Date(), state: APPOINTMENT_STATE_CONFIRMED, reason: 'Confirmado por médico' },
      ],
      cost: costFor(byCode['CONS-NEUR'], PARTIAL_COVERAGE),
    },
    {
      patient: snapPat(pat4, puid4),
      doctor:  snapDoc(doc1, uid1),
      dateHour: futureDate(4, 11, 0),
      duration: 20,
      headquarter: snapHq(hqBelgrano),
      procedure: snapProc(byCode['ECG']),
      state: APPOINTMENT_STATE_CONFIRMED,
      historicalState: [
        { dateHour: pastDate(2), state: APPOINTMENT_STATE_RESERVED,  reason: 'Reserva inicial' },
        { dateHour: pastDate(1), state: APPOINTMENT_STATE_CONFIRMED, reason: 'Confirmado' },
      ],
      cost: costFor(byCode['ECG'], TOTAL_COVERAGE),
    },
    {
      patient: snapPat(pat0, puid0),
      doctor:  snapDoc(doc2, uid2),
      dateHour: futureDate(10, 12, 0),
      duration: 30,
      headquarter: snapHq(hqNorte),
      procedure: snapProc(byCode['CONS-DERM']),
      state: APPOINTMENT_STATE_CONFIRMED,
      historicalState: [
        { dateHour: pastDate(3), state: APPOINTMENT_STATE_RESERVED,  reason: 'Reserva inicial' },
        { dateHour: pastDate(2), state: APPOINTMENT_STATE_CONFIRMED, reason: 'Confirmado' },
      ],
      cost: costFor(byCode['CONS-DERM'], NOT_COVERAGE),
    },

    // ── CAMBIO PENDIENTE DE CONFIRMACIÓN ─────────────────────────────────────
    {
      patient: snapPat(pat1, puid1),
      doctor:  snapDoc(doc3, uid3),
      dateHour: futureDate(6, 14, 0),
      duration: 45,
      headquarter: snapHq(hqPalermo),
      procedure: snapProc(byCode['CONS-NEUR']),
      state: APPOINTMENT_STATE_RESERVED,
      historicalState: [
        { dateHour: pastDate(4), state: APPOINTMENT_STATE_RESERVED,  reason: 'Reserva inicial' },
        { dateHour: pastDate(1), state: APPOINTMENT_STATE_RESERVED, reason: 'Médico propuso cambio de horario' },
      ],
      cost: costFor(byCode['CONS-NEUR'], TOTAL_COVERAGE),
    },

    // ── FUTURO ECO-ABD varios pacientes ─────────────────────────────────────
    {
      patient: snapPat(pat2, puid2),
      doctor:  snapDoc(doc1, uid1),
      dateHour: futureDate(8, 9, 0),
      duration: 30,
      headquarter: snapHq(hqSur),
      procedure: snapProc(byCode['ECO-ABD']),
      state: APPOINTMENT_STATE_RESERVED,
      historicalState: [
        { dateHour: new Date(), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial' },
      ],
      cost: costFor(byCode['ECO-ABD'], NOT_COVERAGE),
    },
    {
      patient: snapPat(pat3, puid3),
      doctor:  snapDoc(doc1, uid1),
      dateHour: futureDate(9, 10, 0),
      duration: 30,
      headquarter: snapHq(hqSur),
      procedure: snapProc(byCode['ECO-ABD']),
      state: APPOINTMENT_STATE_CONFIRMED,
      historicalState: [
        { dateHour: pastDate(1), state: APPOINTMENT_STATE_RESERVED,  reason: 'Reserva inicial' },
        { dateHour: new Date(), state: APPOINTMENT_STATE_CONFIRMED, reason: 'Confirmado' },
      ],
      cost: costFor(byCode['ECO-ABD'], TOTAL_COVERAGE),
    },

    // ── TURNOS EXTRA PARA JUAN PÉREZ: pruebas de paginación ────────────────
    ...Array.from({ length: 12 }, (_, index) => ({
      patient: snapPat(pat0, puid0),
      doctor: snapDoc(index % 2 === 0 ? doc0 : doc1, index % 2 === 0 ? uid0 : uid1),
      dateHour: futureDate(12 + index, 8 + (index % 6), index % 2 === 0 ? 0 : 30),
      duration: index % 2 === 0 ? 30 : 45,
      headquarter: snapHq(index % 2 === 0 ? hqPalermo : hqSur),
      procedure: snapProc(index % 2 === 0 ? byCode['CONS-CLIN'] : byCode['CONS-CARD']),
      state: index % 3 === 0 ? APPOINTMENT_STATE_RESERVED : APPOINTMENT_STATE_CONFIRMED,
      historicalState: [
        { dateHour: pastDate(1), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial para prueba de paginación' },
      ],
      cost: costFor(index % 2 === 0 ? byCode['CONS-CLIN'] : byCode['CONS-CARD'], TOTAL_COVERAGE),
    })),
    ...Array.from({ length: 12 }, (_, index) => ({
      patient: snapPat(pat0, puid0),
      doctor: snapDoc(index % 2 === 0 ? doc2 : doc3, index % 2 === 0 ? uid2 : uid3),
      dateHour: pastDate(15 + index, 9 + (index % 5), index % 2 === 0 ? 0 : 30),
      duration: index % 2 === 0 ? 30 : 45,
      headquarter: snapHq(index % 2 === 0 ? hqNorte : hqBelgrano),
      procedure: snapProc(index % 2 === 0 ? byCode['CONS-DERM'] : byCode['CONS-NEUR']),
      state: index % 4 === 0 ? APPOINTMENT_STATE_CANCELED : APPOINTMENT_STATE_DONE,
      historicalState: [
        { dateHour: pastDate(20 + index), state: APPOINTMENT_STATE_RESERVED, reason: 'Reserva inicial para prueba de paginación' },
        {
          dateHour: pastDate(14 + index),
          state: index % 4 === 0 ? APPOINTMENT_STATE_CANCELED : APPOINTMENT_STATE_DONE,
          reason: index % 4 === 0 ? 'Cancelado para prueba de historial' : 'Realizado para prueba de historial',
        },
      ],
      cost: costFor(index % 2 === 0 ? byCode['CONS-DERM'] : byCode['CONS-NEUR'], PARTIAL_COVERAGE),
    })),
  ]);

  console.log(`📅  ${appointments.length} turnos creados`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════════════════
  await NotificationsDAO.insertMany([
    {
      receiverId: puid0.toString(),
      state: 'UNREAD',
      message: 'Su turno de Consulta Cardiológica fue confirmado para los próximos días.',
      procedureName: 'Consulta Cardiológica',
    },
    {
      receiverId: puid1.toString(),
      state: 'UNREAD',
      message: 'El médico propuso un cambio de horario para su turno de Consulta Neurológica. Por favor confirme o rechace el cambio.',
      procedureName: 'Consulta Neurológica',
    },
    {
      receiverId: uid1.toString(),
      state: 'UNREAD',
      message: 'El paciente Juan Pérez reservó un turno de Consulta Cardiológica.',
      procedureName: 'Consulta Cardiológica',
    },
    {
      receiverId: puid4.toString(),
      state: 'READ',
      message: 'Su turno de Electrocardiograma fue confirmado.',
      procedureName: 'Electrocardiograma',
    },
    {
      receiverId: uid1.toString(),
      state: 'READ',
      message: 'El paciente Carlos Vega canceló su turno de Electrocardiograma.',
      procedureName: 'Electrocardiograma',
    },
  ]);

  console.log('🔔  Notificaciones creadas');

  // ── Resumen ────────────────────────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════');
  console.log('✅  SEED COMPLETADO');
  console.log('══════════════════════════════════════════');
  console.log('\n📧  CREDENCIALES DE PRUEBA\n');
  console.log('── MÉDICOS ────────────────────────────────');
  console.log('  garcia@sweetmedical.com    / Doctor123!  (Clínica, ECG, Rx)');
  console.log('  lopez@sweetmedical.com     / Doctor456!  (Cardiología, ECG, Eco)');
  console.log('  martinez@sweetmedical.com  / Doctor789!  (Dermatología, Neurología)');
  console.log('  rodriguez@sweetmedical.com / DoctorABC!  (Oftalmología, Neurología, Eco)');
  console.log('\n── PACIENTES ──────────────────────────────');
  console.log('  juan.perez@gmail.com   / Paciente123!  (OSDE 210)');
  console.log('  maria.gomez@gmail.com  / Paciente456!  (Medicus Gold)');
  console.log('  pedro.diaz@gmail.com   / Paciente789!  (Swiss Classic)');
  console.log('  laura.torres@gmail.com / PacienteABC!  (OSDE 310)');
  console.log('  carlos.vega@gmail.com  / PacienteDEF!  (Medicus Silver)');
  console.log('══════════════════════════════════════════\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Error en seed:', err);
  process.exit(1);
});
