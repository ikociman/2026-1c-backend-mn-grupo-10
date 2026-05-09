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

    updateAppointment(appointmentId, changes) {
        return AppointmentDao.findById(appointmentId)
            .then(appointment => {
                if (!appointment) {
                    return Promise.reject(
                        new NotFoundException(`Appointment doesn't exist with id ${appointmentId}`)
                    );
                }
                if (changes.state) {
                    appointment.historicalState.push({
                        dateHour: new Date(),
                        state: appointment.state,
                        reason: changes.reason || ''
                    });
                }
                Object.assign(appointment, changes);
                return appointment.save();
            });
    }

    getAppointments(doctorId, patientId, startDate, endDate, state, procedureId) {
        const query = {};
        if (doctorId) {
            query['doctor.id'] = doctorId;
        }
        if (patientId) {
            query['patient.id'] = patientId;
        }
        if (procedureId) {
            query['procedure.id'] = procedureId;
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
        return AppointmentDao.find(query);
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

    getById(id) {
        return AppointmentDao.findById(id)
            .then(appointment => {
                if (!appointment) {
                    return Promise.reject(new NotFoundException(`Appointment doesn't exist with id ${id}`));
                }
                return appointment;
            });
    }

    save(appointment){

        return new AppointmentDao({
            patient: {
                id: appointment.getPatient().getId(),
                name: appointment.getPatient().getName()
            },
            doctor: {
                id: appointment.getDoctor().getId(),
                name: appointment.getDoctor().getName(),
                registration: appointment.getDoctor().getRegistration()
            },
            dateHour: appointment.getDateHour(),
            duration: appointment.getDuration(),
            headquarter: {
                name: appointment.getHeadquarter().getName(),
                address: appointment.getHeadquarter().getAddress()
            },
            procedure: {
                code: appointment.getProcedure().getCode(),
                name: appointment.getProcedure().getName(),
            },
            state: appointment.getState(),
            historicalState: appointment.getHistoricalState().map(hs => ({
                dateHour: hs.dateHour,
                state: hs.state,
                reason: hs.reason
            })),
            cost: appointment.getCost()
        }).save();
        
    }

}

module.exports = AppointmentRepository
