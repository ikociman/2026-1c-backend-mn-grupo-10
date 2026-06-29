const Appointment = require("../domain/Appointment");
const {NotFoundException} = require("../exception/HttpException");
const { AppointmentDao } = require("./model/AppointmentDao");

class AppointmentRepository {
    constructor() {
        this.appointments = [];
        this.nextId = 1
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    /**
     * @returns {Appointment|null}
     */
    _mapToDomain(dao) {
        if (!dao) return null;
        return new Appointment(
            dao._id.toString(),
            {
                id: dao.doctor.id,
                userId: dao.doctor.userId,
                name: dao.doctor.name,
                registration: dao.doctor.registration
            },
            {
                id: dao.patient.id,
                userId: dao.patient.userId,
                document: dao.patient.document,
                name: dao.patient.name
            },
            dao.dateHour,
            dao.duration,
            {
                id:dao.headquarter.id,
                name: dao.headquarter.name,
                address: dao.headquarter.address
            },
            {
                code: dao.procedure.code,
                name: dao.procedure.name,
                description: dao.procedure.name
            },
            dao.state,
            dao.historicalState || [],
            dao.cost
        );
    }

    /**
     * @returns {Promise<Appointment>}
     */
    updateAppointment(appointmentId, changes) {
        return AppointmentDao.findById(appointmentId)
            .then(appointment => {
                if (!appointment) {
                    return Promise.reject(
                        new NotFoundException(`Appointment doesn't exist with id ${appointmentId}`)
                    );
                }
                if (changes.state || changes.dateHour) {
                    appointment.historicalState.push({
                        dateHour: new Date(),
                        state: appointment.state,
                        reason: changes.reason || ''
                    });
                }
                Object.assign(appointment, changes);
                return appointment.save();
            })
            .then(savedDao => this._mapToDomain(savedDao));
    }

    /**
     * @returns {Promise<Appointment[]>}
     */
    getAppointments(doctorId, patientId, startDate, endDate, state, procedureId) {
        
        const query = {};
        if (doctorId) {
            query['doctor.id'] = doctorId;
        }
        if (patientId) {
            query['patient.id'] = patientId;
        }
        if (procedureId) {
            query['procedure.code'] = procedureId;
        }
        if (state) {
            query.state = state;
        }
        if (startDate || endDate) {
            query.dateHour = {};
            if (startDate) {
                query.dateHour.$gte = new Date(startDate);
            }
            if (endDate) {
                query.dateHour.$lte = new Date(endDate);
            }
        }
        return AppointmentDao.find(query)
            .then(daos => daos.map(dao => this._mapToDomain(dao)));
    }



    /*
    Innecesario se hace la consulta en mongo
    matchFilters(appointment, filters) {
        const { doctorId, patientId, procedureId, state, startDate, endDate } = filters;
        const appointmentDate = new Date(appointment.dateHour);
        const appointmentDoctorId = appointment.getDoctor?.() ? appointment.getDoctor().getId() : appointment.doctor?.id;
        const pId = appointment.getPatient?.() ? appointment.getPatient().getId() : appointment.patient?.id;
        const appointmentProcedureId = appointment.getProcedure?.() ? appointment.getProcedure().getId() : appointment.procedure?.id;

        return (
            (!doctorId || appointmentDoctorId === doctorId) &&
            (!patientId || pId === patientId) &&
            (!procedureId || appointmentProcedureId === procedureId) &&
            (!state || appointment.state === state) &&
            (!startDate || appointmentDate >= startDate) &&
            (!endDate || appointmentDate <= endDate)
        );
    }
    */

    /**
     * @returns {Promise<Appointment>}
     */
    getById(id) {
        return AppointmentDao.findById(id)
            .then(appointment => {
                if (!appointment) {
                    return Promise.reject(new NotFoundException(`Appointment doesn't exist with id ${id}`));
                }
                return this._mapToDomain(appointment);
            });
    }

    /**
     * @returns {Promise<Appointment>}
     */
    save(appointment){
        const dao = new AppointmentDao({
            patient: {
                id: appointment.patient.id,
                userId: appointment.patient.userId,
                document: appointment.patient.document,
                name: appointment.patient.name
            },
            doctor: {
                id: appointment.doctor.id,
                userId: appointment.doctor.userId,
                name: appointment.doctor.name,
                registration: appointment.doctor.registration
            },
            dateHour: appointment.dateHour,
            duration: appointment.duration,
            headquarter: {
                name: appointment.headquarter.name,
                address: appointment.headquarter.address
            },
            procedure: {
                code: appointment.procedure.code,
                name: appointment.procedure.name,
            },
            state: appointment.state,
            historicalState: (appointment.historicalState || []).map(hs => ({
                dateHour: hs.dateHour,
                state: hs.state,
                reason: hs.reason
            })),
            cost: appointment.cost
        });

        if (appointment.id) {
            dao._id = appointment.id;
        }

        return dao.save().then(savedDao => this._mapToDomain(savedDao));
    }

}

module.exports = AppointmentRepository
