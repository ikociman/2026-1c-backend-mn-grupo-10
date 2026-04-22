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

    updateAppointment(updateAppointment) {
        return Promise.resolve()
            .then(() => {
                const appointment = this.appointments.find(a => a.id == updateAppointment.id);
                if (!appointment) {
                    return Promise.reject(new NotFoundException(`Appointment doesn't exist with id ${updateAppointment.id}`));
                }

                const { id: _id, ...changes } = updateAppointment;
                Object.assign(appointment, changes);
                return appointment;
            });
    }

    getAppointments(medicId, patientId, startDate, endDate, state, serviceId) {
        return Promise.resolve()
            .then(() => {
                const filters = {
                    medicId,
                    patientId,
                    serviceId,
                    state,
                    startDate: startDate ? new Date(startDate) : null,
                    endDate: endDate ? new Date(endDate) : null
                };

                return this.appointments.filter(appointment => this.matchFilters(appointment, filters));
        });
    }

    matchFilters(appointment, filters) {
        const { medicId, patientId, serviceId, state, startDate, endDate } = filters;
        const appointmentDate = new Date(appointment.dateHour);
        const doctorId = appointment.getDoctor?.() ? appointment.getDoctor().getId() : appointment.doctor?.id;
        const pId = appointment.getPatient?.() ? appointment.getPatient().getId() : appointment.patient?.id;

        return (
            (!medicId || doctorId === medicId) &&
            (!patientId || pId === patientId) &&
            (!serviceId || appointment.serviceId === serviceId) &&
            (!state || appointment.state === state) &&
            (!startDate || appointmentDate >= startDate) &&
            (!endDate || appointmentDate <= endDate)
        );
    }

    getById(id) {
        return Promise.resolve()
            .then(() => {
                const appointment = this.appointments.find(a => a.id === id.toString());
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