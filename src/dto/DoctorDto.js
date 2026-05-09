class DoctorDto {
    constructor(id, name, registration) {
        this.id = id;
        this.name = name;
        this.registration = registration;
    }

    static fromDoctor(doctor) {
        return new DoctorDto(
            doctor.getId(),
            doctor.getName(),
            doctor.getRegistration()
        );
    }
}

class AvailabilityDto {
    constructor(weekDay, startTime, endTime, headquarterId) {
        this.weekDay = weekDay;
        this.startTime = startTime;
        this.endTime = endTime;
        this.headquarterId = headquarterId;
    }

    static fromAvailability(availability) {
        return new AvailabilityDto(
            availability.getWeekDay(),
            availability.getStartTime(),
            availability.getEndTime(),
            availability.getHeadquarter().getId()
        );
    }
}

module.exports = { DoctorDto, AvailabilityDto };