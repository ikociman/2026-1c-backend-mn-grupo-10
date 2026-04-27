const {NotFoundException} = require("../exception/HttpException");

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
        return Promise.resolve()
            .then(() => {
                const appointment = this.appointments.find(a => a.id == appointmentId);
                if (!appointment) {
                    return Promise.reject(new NotFoundException(`Appointment doesn't exist with id ${appointmentId}`));
                }
                if(changes.state){
                    appointment.historicalState.push(appointment.state)
                }
                Object.assign(appointment, changes);
                return appointment;
            });
    }

    getAppointments(doctorId, patientId, startDate, endDate, state, procedureId) {
        return Promise.resolve()
            .then(() => {
                const filters = {
                    doctorId,
                    patientId,
                    procedureId,
                    state,
                    startDate: startDate ? new Date(startDate) : null,
                    endDate: endDate ? new Date(endDate) : null
                };

                return this.appointments.filter(appointment => this.matchFilters(appointment, filters));
        });
    }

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

    getById(id) {
        return Promise.resolve()
            .then(() => {
                const appointment = this.appointments.find(a => a.id == id);
                if (!appointment) {
                    return Promise.reject(new NotFoundException(`Appointment doesn't exist with id ${id}`));
                }
                return appointment;
            });
    }

    save(appointment){
        return Promise.resolve()
            .then(() => {
                appointment.setId(this.nextId.toString());
                this.appointments.push(appointment);
                this.nextId = this.nextId + 1;
                return appointment;
            });
    }

}

module.exports = AppointmentRepository
