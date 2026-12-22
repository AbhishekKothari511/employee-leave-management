import { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import api from "../api/client";
import { calculateInclusiveDays } from "../utils/format";

const LEAVE_TYPES = ["Casual", "Sick", "Earned"];

const LeaveRequestForm = ({ onCreated }) => {
  const [form, setForm] = useState({
    leaveType: "Casual",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const previewDays = calculateInclusiveDays(form.startDate, form.endDate);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.startDate || !form.endDate) {
      setError("Please select both a start date and an end date.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    if (form.reason.trim().length < 5) {
      setError("Please enter a reason of at least 5 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/leaves", {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      });

      setForm({ leaveType: "Casual", startDate: "", endDate: "", reason: "" });
      setSuccess("Leave request submitted successfully.");
      if (onCreated) onCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Apply for Leave</h2>
      <p className="mt-0.5 text-sm text-slate-500">
        Submit a new request for admin review.
      </p>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="leaveType" className="mb-1.5 block text-sm font-medium text-slate-700">
            Leave type
          </label>
          <select
            id="leaveType"
            name="leaveType"
            value={form.leaveType}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            {LEAVE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type} Leave
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startDate" className="mb-1.5 block text-sm font-medium text-slate-700">
              Start date
            </label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label htmlFor="endDate" className="mb-1.5 block text-sm font-medium text-slate-700">
              End date
            </label>
            <input
              id="endDate"
              name="endDate"
              type="date"
              min={form.startDate || undefined}
              value={form.endDate}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {previewDays > 0 && (
          <p className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700">
            Duration: {previewDays} {previewDays === 1 ? "day" : "days"} (inclusive)
          </p>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="reason" className="text-sm font-medium text-slate-700">
              Reason
            </label>
            <span className="text-xs text-slate-400">{form.reason.length}/500</span>
          </div>
          <textarea
            id="reason"
            name="reason"
            rows={3}
            maxLength={500}
            value={form.reason}
            onChange={handleChange}
            placeholder="Briefly explain why you need leave..."
            className="w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Submitting..." : "Submit Leave Request"}
        </button>
      </form>
    </div>
  );
};

export default LeaveRequestForm;
