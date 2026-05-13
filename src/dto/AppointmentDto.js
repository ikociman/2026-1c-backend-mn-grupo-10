const toStringOrUndefined = (value) => (value === undefined || value === null ? undefined : String(value));

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateAppointmentRequest:
 *       type: object
 *       required:
 *         - doctorId
 *         - patientId
 *         - headquarterId
 *         - procedureCode
 *         - dateHour
 *       properties:
 *         doctorId:
 *           type: string
 *         patientId:
 *           type: string
 *         headquarterId:
 *           type: string
 *         procedureCode:
 *           type: string
 *         dateHour:
 *           type: string
 *           format: date-time
 *     UpdateAppointmentRequest:
 *       type: object
 *       properties:
 *         state:
 *           type: string
 *           enum: [RESERVED, CONFIRMED, DONE, CANCELED]
 *         dateHour:
 *           type: string
 *           format: date-time
 *         reason:
 *           type: string
 *         confirmChange:
 *           type: boolean
 *     DeleteAppointmentRequest:
 *       type: object
 *       properties:
 *         reason:
 *           type: string
 *     GetAvailableAppointmentsQuery:
 *       type: object
 *       required:
 *         - procedureId
 *         - date
 *       properties:
 *         procedureId:
 *           type: string
 *         doctorId:
 *           type: string
 *         headquarterId:
 *           type: string
 *         date:
 *           type: string
 *           format: date
 *     GetAppointmentsQuery:
 *       type: object
 *       properties:
 *         doctorId:
 *           type: string
 *         patientId:
 *           type: string
 *         procedureId:
 *           type: string
 *         state:
 *           type: string
 *           enum: [RESERVED, CONFIRMED, DONE, CANCELED]
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *     AppointmentHistoricalStateResponse:
 *       type: object
 *       properties:
 *         dateHour:
 *           type: string
 *         state:
 *           type: string
 *         reason:
 *           type: string
 *     AppointmentPatientResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         name:
 *           type: string
 *     AppointmentDoctorResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         name:
 *           type: string
 *         registration:
 *           type: string
 *     AppointmentHeadquarterResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         address:
 *           type: string
 *     AppointmentProcedureResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         code:
 *           type: string
 *         description:
 *           type: string
 *         durationMinutes:
 *           type: integer
 *         cost:
 *           type: number
 *     AppointmentResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         patient:
 *           $ref: '#/components/schemas/AppointmentPatientResponse'
 *         doctor:
 *           $ref: '#/components/schemas/AppointmentDoctorResponse'
 *         dateHour:
 *           type: string
 *         duration:
 *           type: integer
 *         headquarter:
 *           $ref: '#/components/schemas/AppointmentHeadquarterResponse'
 *         procedure:
 *           $ref: '#/components/schemas/AppointmentProcedureResponse'
 *         state:
 *           type: string
 *         historicalState:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AppointmentHistoricalStateResponse'
 *         cost:
 *           type: number
 *     AppointmentAvailableResponse:
 *       type: object
 *       properties:
 *         doctor:
 *           $ref: '#/components/schemas/AppointmentDoctorResponse'
 *         dateHour:
 *           type: string
 *         duration:
 *           type: integer
 *         headquarter:
 *           $ref: '#/components/schemas/AppointmentHeadquarterResponse'
 *         procedure:
 *           $ref: '#/components/schemas/AppointmentProcedureResponse'
 *         cost:
 *           type: number
 */

class AppointmentHistoricalStateResponse {
    constructor(dateHour, state, reason) {
        this.dateHour = dateHour;
        this.state = state;
        this.reason = reason;
    }

    static fromHistoricalState(historicalState) {
        return new AppointmentHistoricalStateResponse(
            historicalState.dateHour,
            historicalState.state,
            historicalState.reason
        );
    }
}

class AppointmentPatientResponse {
    constructor(id, userId, name) {
        this.id = id;
        this.userId = userId;
        this.name = name;
    }

    static fromPatient(patient) {
        if (!patient) {
            return new AppointmentPatientResponse(undefined, undefined, undefined);
        }

        return new AppointmentPatientResponse(
            toStringOrUndefined(patient.id ?? patient.getId?.()),
            toStringOrUndefined(patient.userId ?? patient.getUserId?.()),
            patient.name ?? patient.getName?.()
        );
    }
}

class AppointmentDoctorResponse {
    constructor(id, userId, name, registration) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.registration = registration;
    }

    static fromDoctor(doctor) {
        if (!doctor) {
            return new AppointmentDoctorResponse(undefined, undefined, undefined, undefined);
        }

        return new AppointmentDoctorResponse(
            toStringOrUndefined(doctor.id ?? doctor.getId?.()),
            toStringOrUndefined(doctor.userId ?? doctor.getUserId?.()),
            doctor.name ?? doctor.getName?.(),
            doctor.registration ?? doctor.getRegistration?.()
        );
    }
}

class AppointmentHeadquarterResponse {
    constructor(id, name, address) {
        this.id = id;
        this.name = name;
        this.address = address;
    }

    static fromHeadquarter(headquarter) {
        if (!headquarter) {
            return new AppointmentHeadquarterResponse(undefined, undefined, undefined);
        }

        return new AppointmentHeadquarterResponse(
            toStringOrUndefined(headquarter.id ?? headquarter.getId?.()),
            headquarter.name ?? headquarter.getName?.(),
            headquarter.address ?? headquarter.getAddress?.()
        );
    }
}

class AppointmentProcedureResponse {
    constructor(id, code, description, durationMinutes, cost) {
        this.id = id;
        this.code = code;
        this.description = description;
        this.durationMinutes = durationMinutes;
        this.cost = cost;
    }

    static fromProcedure(procedure, durationMinutes, cost) {
        if (!procedure) {
            return new AppointmentProcedureResponse(undefined, undefined, undefined, durationMinutes, cost);
        }

        return new AppointmentProcedureResponse(
            toStringOrUndefined(procedure.id ?? procedure.getId?.() ?? procedure.code ?? procedure.getCode?.()),
            toStringOrUndefined(procedure.code ?? procedure.getCode?.() ?? procedure.id ?? procedure.getId?.()),
            procedure.description ?? procedure.name ?? procedure.getName?.(),
            durationMinutes ?? procedure.durationMinutes ?? procedure.getMinutesDuration?.(),
            cost ?? procedure.cost ?? procedure.getCost?.()
        );
    }
}

class AppointmentResponse {
    constructor(id, patient, doctor, dateHour, duration, headquarter, procedure, state, historicalState, cost) {
        this.id = id;
        this.patient = patient;
        this.doctor = doctor;
        this.dateHour = dateHour;
        this.duration = duration;
        this.headquarter = headquarter;
        this.procedure = procedure;
        this.state = state;
        this.historicalState = historicalState;
        this.cost = cost;
    }

    static fromAppointment(appointment) {
        const historicalState = (appointment.historicalState ?? []).map((item) =>
            AppointmentHistoricalStateResponse.fromHistoricalState(item)
        );

        return new AppointmentResponse(
            appointment.id,
            AppointmentPatientResponse.fromPatient(appointment.patient),
            AppointmentDoctorResponse.fromDoctor(appointment.doctor),
            appointment.dateHour,
            appointment.duration,
            AppointmentHeadquarterResponse.fromHeadquarter(appointment.headquarter),
            AppointmentProcedureResponse.fromProcedure(appointment.procedure, appointment.duration, appointment.cost),
            appointment.state,
            historicalState,
            appointment.cost
        );
    }
}

class AppointmentAvailableResponse {
    constructor(doctor, dateHour, duration, headquarter, procedure, cost) {
        this.doctor = doctor;
        this.dateHour = dateHour;
        this.duration = duration;
        this.headquarter = headquarter;
        this.procedure = procedure;
        this.cost = cost;
    }

    static fromAvailableAppointment(doctor, dateHour, duration, headquarter, procedure, cost) {
        return new AppointmentAvailableResponse(
            AppointmentDoctorResponse.fromDoctor(doctor),
            dateHour,
            duration,
            AppointmentHeadquarterResponse.fromHeadquarter(headquarter),
            AppointmentProcedureResponse.fromProcedure(procedure, duration, cost),
            cost
        );
    }
}

module.exports = {
    AppointmentHistoricalStateResponse,
    AppointmentPatientResponse,
    AppointmentDoctorResponse,
    AppointmentHeadquarterResponse,
    AppointmentProcedureResponse,
    AppointmentResponse,
    AppointmentAvailableResponse
};