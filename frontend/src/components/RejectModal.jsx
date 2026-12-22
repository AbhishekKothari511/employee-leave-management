import { useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { formatDate } from "../utils/format";

const RejectModal = ({ leave, onClose, onConfirm, submitting }) => {
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  if (!leave) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      setError("Please provide a rejection comment (at least 3 characters).");
      return;
    }

    setError("");
    const resultError = await onConfirm(leave._id, trimmed);
    if (resultError) {
      setError(resultError);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="reject-modal-title" className="text-lg font-semibold text-slate-900">
              Reject Leave Request
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {leave.employee?.name} · {leave.leaveType} ({formatDate(leave.startDate)} →{" "}
              {formatDate(leave.endDate)})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="rejectionComment" className="text-sm font-medium text-slate-700">
                Rejection comment <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400">{comment.length}/500</span>
            </div>
            <textarea
              id="rejectionComment"
              rows={4}
              maxLength={500}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (error) setError("");
              }}
              placeholder="Explain why this request cannot be approved..."
              className="w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              autoFocus
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Rejecting..." : "Confirm Reject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RejectModal;
