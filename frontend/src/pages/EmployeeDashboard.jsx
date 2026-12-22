import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  ClipboardList,
  Mail,
  RefreshCw,
  UserCircle2,
  XCircle,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import LeaveRequestForm from "../components/LeaveRequestForm";
import { formatDate, formatDateTime } from "../utils/format";

const FILTER_OPTIONS = ["All", "Pending", "Approved", "Rejected", "Cancelled"];

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = statusFilter !== "All" ? { status: statusFilter } : {};
      const { data } = await api.get("/leaves/my", { params });
      setLeaves(data.leaves);
      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your leave requests.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleCancel = async (id) => {
    const confirmed = window.confirm("Cancel this pending leave request?");
    if (!confirmed) return;

    setCancellingId(id);
    setError("");
    try {
      await api.patch(`/leaves/${id}/cancel`);
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel leave request.");
    } finally {
      setCancellingId(null);
    }
  };

  const initials = (user?.name || "E")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Employee Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              View your profile, submit leave requests, and track approvals.
            </p>
          </div>
          <button
            onClick={fetchLeaves}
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
            label="Pending"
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column: Profile + Apply Form */}
          <div className="space-y-6 lg:col-span-1">
            {/* Employee Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-base font-bold text-white">
                  {initials}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{user?.name}</h2>
                  <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
                    {user?.role}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <span>{user?.department || "General"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <UserCircle2 className="h-4 w-4 text-slate-400" />
                  <span>Joined {formatDate(user?.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Leave Application Form */}
            <LeaveRequestForm onCreated={fetchLeaves} />
          </div>

          {/* Right column: Leave History */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Leave History</h2>
                  <p className="text-sm text-slate-500">
                    Track statuses and cancel pending requests if your plans change.
                  </p>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {FILTER_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => setStatusFilter(option)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        statusFilter === option
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                </div>
              ) : leaves.length === 0 ? (
                <div className="py-16 text-center">
                  <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-700">No leave requests found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {statusFilter === "All"
                      ? "Use the form on the left to submit your first request."
                      : `You have no ${statusFilter.toLowerCase()} leave requests.`}
                  </p>
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="pb-3 pr-4">Type</th>
                        <th className="pb-3 pr-4">Dates</th>
                        <th className="pb-3 pr-4">Days</th>
                        <th className="pb-3 pr-4">Reason</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaves.map((leave) => (
                        <tr key={leave._id} className="align-top">
                          <td className="py-4 pr-4 font-medium text-slate-900">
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
                          <td className="py-4 pr-4 text-slate-700">
                            {leave.totalDays} {leave.totalDays === 1 ? "day" : "days"}
                          </td>
                          <td className="py-4 pr-4 text-slate-600 max-w-[220px]">
                            <p className="break-words">{leave.reason}</p>
                            {leave.status === "Rejected" && leave.rejectionComment && (
                              <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
                                <span className="font-semibold">Admin comment:</span>{" "}
                                {leave.rejectionComment}
                              </div>
                            )}
                            {leave.reviewedBy && leave.status !== "Pending" && (
                              <p className="mt-1 text-[11px] text-slate-400">
                                Reviewed by {leave.reviewedBy.name}
                              </p>
                            )}
                          </td>
                          <td className="py-4 pr-4">
                            <StatusBadge status={leave.status} />
                          </td>
                          <td className="py-4 text-right">
                            {leave.status === "Pending" ? (
                              <button
                                onClick={() => handleCancel(leave._id)}
                                disabled={cancellingId === leave._id}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                {cancellingId === leave._id ? "Cancelling..." : "Cancel"}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
