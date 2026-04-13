class SystemController {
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