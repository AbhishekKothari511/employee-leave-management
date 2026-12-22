const mongoose = require("mongoose");

const LEAVE_TYPES = ["Casual", "Sick", "Earned"];
const LEAVE_STATUSES = ["Pending", "Approved", "Rejected", "Cancelled"];

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Employee reference is required"],
    },
    leaveType: {
      type: String,
      enum: {
        values: LEAVE_TYPES,
        message: "Leave type must be Casual, Sick, or Earned",
      },
      required: [true, "Leave type is required"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    totalDays: {
      type: Number,
      required: true,
      min: [1, "Leave must be at least 1 day"],
    },
    reason: {
      type: String,
      required: [true, "Reason is required"],
      trim: true,
      minlength: [5, "Reason must be at least 5 characters"],
      maxlength: [500, "Reason cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: LEAVE_STATUSES,
      default: "Pending",
    },
    rejectionComment: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Rejection comment cannot exceed 500 characters"],
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

leaveRequestSchema.index({ employee: 1, startDate: 1, endDate: 1 });
leaveRequestSchema.index({ status: 1, createdAt: -1 });

const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);

module.exports = { LeaveRequest, LEAVE_TYPES, LEAVE_STATUSES };
