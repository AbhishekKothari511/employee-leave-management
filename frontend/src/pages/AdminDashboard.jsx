import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  RotateCcw,
  Search,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import api from "../api/client";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import RejectModal from "../components/RejectModal";
import { formatDate, formatDateTime } from "../utils/format";

const STATUS_OPTIONS = ["All", "Pending", "Approved", "Rejected", "Cancelled"];
const TYPE_OPTIONS = ["All", "Casual", "Sick", "Earned"];

const AdminDashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  // Debounce search typing so the API is not called on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchAllLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (typeFilter !== "All") params.leaveType = typeFilter;
      if (searchQuery) params.search = searchQuery;

      const { data } = await api.get("/leaves", { params });
      setLeaves(data.leaves);
      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, searchQuery]);

  useEffect(() => {
    fetchAllLeaves();
  }, [fetchAllLeaves]);

  const showNotice = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3500);
  };

  const handleApprove = async (leave) => {
    const confirmed = window.confirm(
      `Approve ${leave.employee?.name}'s ${leave.leaveType} leave (${leave.totalDays} day(s))?`
    );
    if (!confirmed) return;

    setProcessingId(leave._id);
    setError("");
    try {
      await api.patch(`/leaves/${leave._id}/review`, { decision: "Approved" });
      showNotice(`Approved ${leave.employee?.name}'s leave request.`);
      await fetchAllLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to approve request.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async (id, rejectionComment) => {
    setProcessingId(id);
    setError("");
    try {
      await api.patch(`/leaves/${id}/review`, {
        decision: "Rejected",
        rejectionComment,
      });
      setRejectTarget(null);
      showNotice("Leave request rejected with comment.");
      await fetchAllLeaves();
      return null;
    } catch (err) {
      return err.response?.data?.message || "Failed to reject request.";
    } finally {
      setProcessingId(null);
    }
  };

  const hasActiveFilters =
    statusFilter !== "All" || typeFilter !== "All" || Boolean(searchInput.trim());

  const resetFilters = () => {
    setStatusFilter("All");
    setTypeFilter("All");
    setSearchInput("");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Admin Leave Console
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review, filter, approve, or reject employee leave requests.
            </p>
          </div>
          <button
            onClick={fetchAllLeaves}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Summary Stat Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Requests"
            value={summary.total}
            icon={ClipboardList}
            iconBg="bg-indigo-50"
            iconColor="text-indigo-600"
          />
          <StatCard
            label="Pending Review"
            value={summary.pending}
            icon={CalendarClock}
            iconBg="bg-amber-50"
            iconColor="text-amber-600"
          />
          <StatCard
            label="Approved"
            value={summary.approved}
            icon={CalendarCheck2}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
          />
          <StatCard
            label="Rejected"
            value={summary.rejected}
            icon={CalendarX2}
            iconBg="bg-rose-50"
            iconColor="text-rose-600"
          />
        </div>

        {/* Feedback Banners */}
        {notice && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filters + Table Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search employee, email, department, or reason..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                aria-label="Filter by status"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    Status: {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                aria-label="Filter by leave type"
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    Type: {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center md:col-span-1 md:justify-end">
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  title="Clear filters"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="md:hidden">Clear</span>
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            </div>
          ) : leaves.length === 0 ? (
            <div className="py-16 text-center">
              <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">No matching leave requests</p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting or clearing your filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-4">Employee</th>
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 pr-4">Dates</th>
                    <th className="pb-3 pr-4">Days</th>
                    <th className="pb-3 pr-4">Reason</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaves.map((leave) => (
                    <tr key={leave._id} className="align-top">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">
                          {leave.employee?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">{leave.employee?.email}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-indigo-600">
                          {leave.employee?.department || "General"}
                        </p>
                      </td>
                      <td className="py-4 pr-4 font-medium text-slate-800 whitespace-nowrap">
                        {leave.leaveType}
                        <p className="mt-0.5 text-[11px] font-normal text-slate-400">
                          {formatDateTime(leave.createdAt)}
                        </p>
                      </td>
                      <td className="py-4 pr-4 text-slate-700 whitespace-nowrap">
                        {formatDate(leave.startDate)}
                        <span className="mx-1 text-slate-400">→</span>
                        {formatDate(leave.endDate)}
                      </td>
                      <td className="py-4 pr-4 text-slate-700 whitespace-nowrap">
                        {leave.totalDays} {leave.totalDays === 1 ? "day" : "days"}
                      </td>
                      <td className="py-4 pr-4 text-slate-600 max-w-[230px]">
                        <p className="break-words">{leave.reason}</p>
                        {leave.status === "Rejected" && leave.rejectionComment && (
                          <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
                            <span className="font-semibold">Rejection reason:</span>{" "}
                            {leave.rejectionComment}
                          </div>
                        )}
                      </td>
                      <td className="py-4 pr-4">
                        <StatusBadge status={leave.status} />
                      </td>
                      <td className="py-4 text-right whitespace-nowrap">
                        {leave.status === "Pending" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleApprove(leave)}
                              disabled={processingId === leave._id}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              onClick={() => setRejectTarget(leave)}
                              disabled={processingId === leave._id}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                            >
                              <ThumbsDown className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <div className="text-right text-[11px] text-slate-400">
                            {leave.reviewedBy ? (
                              <>
                                <p>By {leave.reviewedBy.name}</p>
                                <p>{formatDateTime(leave.reviewedAt)}</p>
                              </>
                            ) : (
                              <span>—</span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <RejectModal
        leave={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
        submitting={Boolean(rejectTarget && processingId === rejectTarget._id)}
      />
    </div>
  );
};

export default AdminDashboard;
