const mongoose = require("mongoose");
const { LeaveRequest, LEAVE_TYPES, LEAVE_STATUSES } = require("../models/LeaveRequest");

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Parse date string as UTC midnight to prevent timezone off-by-one shifts
const parseDateOnly = (value) => {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (
      date.getUTCFullYear() === Number(year) &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
    ) {
      return date;
    }
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

const calculateTotalDays = (startDate, endDate) => {
  return Math.floor((endDate.getTime() - startDate.getTime()) / MS_PER_DAY) + 1;
};

const buildSummary = (leaves) => {
  return leaves.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.status === "Pending") acc.pending += 1;
      if (item.status === "Approved") acc.approved += 1;
      if (item.status === "Rejected") acc.rejected += 1;
      if (item.status === "Cancelled") acc.cancelled += 1;
      return acc;
    },
    { total: 0, pending: 0, approved: 0, rejected: 0, cancelled: 0 }
  );
};

// @desc    Create a new leave request
// @route   POST /api/leaves
// @access  Private (Employee)
const createLeave = async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !LEAVE_TYPES.includes(leaveType)) {
      return res.status(400).json({
        message: "Leave type must be one of: Casual, Sick, Earned",
      });
    }

    const parsedStart = parseDateOnly(startDate);
    const parsedEnd = parseDateOnly(endDate);

    if (!parsedStart || !parsedEnd) {
      return res.status(400).json({
        message: "Please provide valid start and end dates (YYYY-MM-DD)",
      });
    }

    if (parsedEnd < parsedStart) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const trimmedReason = String(reason || "").trim();
    if (trimmedReason.length < 5) {
      return res.status(400).json({
        message: "Please provide a reason of at least 5 characters",
      });
    }

    // Prevent overlapping Pending or Approved leave requests for the same employee
    const overlapping = await LeaveRequest.findOne({
      employee: req.user._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: parsedEnd },
      endDate: { $gte: parsedStart },
    });

    if (overlapping) {
      return res.status(409).json({
        message: "You already have a Pending or Approved leave overlapping these dates",
      });
    }

    const totalDays = calculateTotalDays(parsedStart, parsedEnd);

    const leave = await LeaveRequest.create({
      employee: req.user._id,
      leaveType,
      startDate: parsedStart,
      endDate: parsedEnd,
      totalDays,
      reason: trimmedReason,
    });

    await leave.populate("employee", "name email department");

    res.status(201).json({
      message: "Leave request submitted successfully",
      leave,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message || "Invalid input";
      return res.status(400).json({ message: firstError });
    }
    next(error);
  }
};

// @desc    Get logged-in employee's leave requests
// @route   GET /api/leaves/my
// @access  Private (Employee)
const getMyLeaves = async (req, res, next) => {
  try {
    const { status } = req.query;
    const allOwnLeaves = await LeaveRequest.find({ employee: req.user._id })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    const leaves =
      status && LEAVE_STATUSES.includes(status)
        ? allOwnLeaves.filter((item) => item.status === status)
        : allOwnLeaves;

    res.status(200).json({
      leaves,
      summary: buildSummary(allOwnLeaves),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own pending leave request
// @route   PATCH /api/leaves/:id/cancel
// @access  Private (Employee owner)
const cancelLeave = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid leave request ID" });
    }

    const leave = await LeaveRequest.findById(id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    // Ensure employees can only cancel their own leave requests
    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only cancel your own leave requests" });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: `Only Pending requests can be cancelled (current status: ${leave.status})`,
      });
    }

    leave.status = "Cancelled";
    await leave.save();
    await leave.populate("reviewedBy", "name email");

    res.status(200).json({
      message: "Leave request cancelled",
      leave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all leave requests with optional filters
// @route   GET /api/leaves
// @access  Private (Admin)
const getAllLeaves = async (req, res, next) => {
  try {
    const { status, leaveType, search } = req.query;

    const allLeaves = await LeaveRequest.find({})
      .populate("employee", "name email department")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    let filtered = allLeaves;

    if (status && status !== "All" && LEAVE_STATUSES.includes(status)) {
      filtered = filtered.filter((item) => item.status === status);
    }

    if (leaveType && leaveType !== "All" && LEAVE_TYPES.includes(leaveType)) {
      filtered = filtered.filter((item) => item.leaveType === leaveType);
    }

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      filtered = filtered.filter((item) => {
        const name = item.employee?.name?.toLowerCase() || "";
        const email = item.employee?.email?.toLowerCase() || "";
        const dept = item.employee?.department?.toLowerCase() || "";
        const reason = item.reason?.toLowerCase() || "";
        return name.includes(q) || email.includes(q) || dept.includes(q) || reason.includes(q);
      });
    }

    res.status(200).json({
      leaves: filtered,
      summary: buildSummary(allLeaves),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a pending leave request
// @route   PATCH /api/leaves/:id/review
// @access  Private (Admin)
const reviewLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { decision, rejectionComment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid leave request ID" });
    }

    if (!["Approved", "Rejected"].includes(decision)) {
      return res.status(400).json({
        message: "Decision must be either 'Approved' or 'Rejected'",
      });
    }

    const trimmedComment = String(rejectionComment || "").trim();
    if (decision === "Rejected" && trimmedComment.length < 3) {
      return res.status(400).json({
        message: "Please provide a rejection comment (at least 3 characters)",
      });
    }

    const leave = await LeaveRequest.findById(id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: `Only Pending requests can be reviewed (current status: ${leave.status})`,
      });
    }

    leave.status = decision;
    leave.rejectionComment = decision === "Rejected" ? trimmedComment : "";
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();

    await leave.save();
    await leave.populate("employee", "name email department");
    await leave.populate("reviewedBy", "name email");

    res.status(200).json({
      message: `Leave request ${decision.toLowerCase()}`,
      leave,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLeave,
  getMyLeaves,
  cancelLeave,
  getAllLeaves,
  reviewLeave,
};
