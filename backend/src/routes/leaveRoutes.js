const express = require("express");
const {
  createLeave,
  getMyLeaves,
  cancelLeave,
  getAllLeaves,
  reviewLeave,
} = require("../controllers/leaveController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Every leave endpoint requires a valid JWT
router.use(protect);

// Employee endpoints
router.post("/", authorizeRoles("employee"), createLeave);
router.get("/my", authorizeRoles("employee"), getMyLeaves);
router.patch("/:id/cancel", authorizeRoles("employee"), cancelLeave);

// Admin endpoints
router.get("/", authorizeRoles("admin"), getAllLeaves);
router.patch("/:id/review", authorizeRoles("admin"), reviewLeave);

module.exports = router;
