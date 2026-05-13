/**
 * @swagger
 * components:
 *   schemas:
 *     HeadquarterResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         address:
 *           type: string
 */

class HeadquarterResponse {
    constructor(id, name, address) {
        this.id = id;
        this.name = name;
        this.address = address;
    }

    static fromHeadquarter(headquarter) {
        return new HeadquarterResponse(
            headquarter.getId(),
            headquarter.getName(),
            headquarter.getAddress()
        );
    }
}

module.exports = { HeadquarterResponse };