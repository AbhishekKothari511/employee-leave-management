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

router.use(protect);

router.post("/", authorizeRoles("employee"), createLeave);
router.get("/my", authorizeRoles("employee"), getMyLeaves);
router.patch("/:id/cancel", authorizeRoles("employee"), cancelLeave);

router.get("/", authorizeRoles("admin"), getAllLeaves);
router.patch("/:id/review", authorizeRoles("admin"), reviewLeave);

module.exports = router;
