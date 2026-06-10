const HeadquarterService = require("../service/HeadquarterService");

class HeadquarterController {
    constructor({ headquarterService = HeadquarterService.instance() } = {}) {
        this.headquarterService = headquarterService;
    }

    /**
     * @swagger
     * /headquarters:
     *   get:
     *     summary: Get all headquarters
     *     tags: [Headquarters]
     *     responses:
     *       200:
     *         description: Headquarters found
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   id:
     *                     type: string
     *                   name:
     *                     type: string
     *                   address:
     *                     type: string
     */
    getHeadquarters(req, res, next) {
        this.headquarterService.getAllHeadquarters()
            .then(h => res.status(200).json(h))
            .catch(next);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

module.exports = HeadquarterController;