const router = require("express").Router();
const reqController = require("../controllers/request.controller");
const auth = require("../middleware/auth");
const admin = require("../middleware/isAdmin");

// User Request Routes
router.post("/user/request-change", auth, reqController.createChangeRequest);
router.get("/user/my-requests", auth, reqController.getMyRequests);

// Admin Routes
router.get("/admin/change-requests", auth, admin, reqController.getAllRequests);
router.post("/admin/change-requests/:id/approve", auth, admin, reqController.approveRequest);
router.post("/admin/change-requests/:id/reject", auth, admin, reqController.rejectRequest);

module.exports = router;
