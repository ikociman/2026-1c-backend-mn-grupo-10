const AppointmentService = require('./AppointmentService');
const PatientService = require('./PatientService');
const DoctorService = require('./DoctorService');
const HeadquarterService = require('./HeadquarterService');
const ProcedureService = require('./ProcedureService');
const PlanService = require('./PlanService');
const { coverageMultiplicator } = require("../domain/CoverageLevel");
const { SlotResponse } = require("../dto/ScheduleDto");

const MS_PER_DAY = 86400000;

class ScheduleService {
    constructor({
        appointmentService = AppointmentService.instance(),
        patientService = PatientService.instance(),
        doctorService = DoctorService.instance(),
        headquarterService = HeadquarterService.instance(),
        procedureService = ProcedureService.instance(),
        planService = PlanService.instance()
    } = {}) {
        this.appointmentService = appointmentService;
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.headquarterService = headquarterService;
        this.procedureService = procedureService;
        this.planService = planService;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getSlots(userId, procedureCode, doctorId, headquarterId, date) {
        const patient = await this.patientService.getPatientByUserId(userId);
        const procedure = await this.procedureService.getProcedure(procedureCode);
        let doctor = null;
        if (doctorId) {
            doctor = await this.doctorService.getDoctor(doctorId);
        }
        let headquarter = null;
        if (headquarterId) {
            headquarter = await this.headquarterService.getHeadquarter(headquarterId);
        }
        const slots = await this.filterAvailableSlots(patient, procedure, doctor, headquarter, date);

        slots.sort(
            (a, b) => new Date(a.dateHour).getTime() - new Date(b.dateHour).getTime()
        );

        return slots;
    }

    async filterAvailableSlots(patient, procedure, doctor, headquarter, date) {
        const slotCost = this.getSlotCost(patient, procedure);
        let doctors = doctor ? [doctor] : await this.doctorService.getDoctorsByProcedure(procedure.code);

        doctors = doctors.filter((d) => !headquarter || d.headquartersIds.some((hq) => hq === headquarter.id));

        const timeSlots = this.buildTimeSlotsBetween(date, procedure.durationMinutes);
        const perDoctor = await Promise.all(doctors.map((d) =>
            this.getAllAvailableSlotsForDoctor(
                d, procedure, headquarter, slotCost, date, timeSlots)));
        return perDoctor.flat();
    }

    getSlotCost(patient, procedure) {
        const coverageLevel = this.planService.getCoverageLevel(patient.plan, procedure);
        return procedure.cost * coverageMultiplicator(coverageLevel);
    }

    startOfUtcDay(date) {
        const d = new Date(date);
        return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
    }

    endOfUtcDay(date) {
        const d = new Date(date);
        return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
    }

    appointmentFetchBoundsForAvailabilitySearch(date) {
        const dayStart = this.startOfUtcDay(date);
        const queryFrom = new Date(dayStart.getTime() - MS_PER_DAY);
        const queryTo = this.endOfUtcDay(date);
        return { queryFrom, queryTo };
    }

    buildTimeSlotsBetween(date, durationMinutes) {
        const durationMs = durationMinutes * 60000;
        const startMs = this.startOfUtcDay(date).getTime();
        const endMs = this.endOfUtcDay(date).getTime();
        const slots = [];
        for (let t = startMs; t + durationMs <= endMs; t += durationMs) {
            slots.push({ start: new Date(t), end: new Date(t + durationMs) });
        }
        return slots;
    }

    createSlot(doctor, cost, procedure, dateHour, headquarter) {
        return SlotResponse.fromSlot(
            doctor,
            dateHour,
            procedure.durationMinutes,
            headquarter,
            procedure,
            cost
        );
    }

    async getAllAvailableSlotsForDoctor(
        doctor, procedure, headquarter, cost, date, slots
    ) {
        const { queryFrom, queryTo } = this.appointmentFetchBoundsForAvailabilitySearch(date);
        const doctorAppointments = await this.appointmentService.getAppointments(
            doctor.id,
            null,
            queryFrom,
            queryTo
        );
        const results = await Promise.all(
            slots.map(async (slot) => {
                const isAvail = await this.appointmentService.isAvailable(doctor, headquarter, slot, doctorAppointments);
                if (!isAvail) return null;

                let slotHeadquarter = headquarter;
                if (!slotHeadquarter) {
                    const hqId = this.appointmentService.getAvailabilityHeadquarterId(doctor, null, slot);
                    if (hqId) {
                        slotHeadquarter = await this.headquarterService.getHeadquarter(hqId);
                    }
                }

                return this.createSlot(doctor, cost, procedure, slot.start, slotHeadquarter);
            })
        );
        return results.filter((dto) => dto != null);
    }
}

module.exports = ScheduleService;
