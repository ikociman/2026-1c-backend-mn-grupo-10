class SystemController {
    getHealth(req, res) {
        return res.status(200).json({
            status: "ok",
            message:"Server running smoothly."
        })
    }
}
export default new SystemController();