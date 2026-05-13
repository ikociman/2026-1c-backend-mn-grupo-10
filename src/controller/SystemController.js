class SystemController {
    /**
     * @swagger
     * /healthcheck:
     *   get:
     *     summary: Check server health
     *     tags: [System]
     *     responses:
     *       200:
     *         description: Server is running normally
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 status:
     *                   type: string
     *                   example: ok
     *                 message:
     *                   type: string
     *                   example: Server running smoothly.
     */
    getHealth(req, res) {
        return res.status(200).json({
            status: "ok",
            message:"Server running smoothly."
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}
module.exports = SystemController