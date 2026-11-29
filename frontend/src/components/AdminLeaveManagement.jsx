
import React, { useEffect, useState, useCallback } from 'react';
import {
    CalendarDays,
    Clock,
    CheckCircle2,
    XCircle,
    RefreshCw,
    FileText,
    User,
    MessageSquare,
} from 'lucide-react';

// Use Vite proxy instead of directly calling the backend.
const API_BASE = '';

const TOKEN_KEY = 'employeehub-token';

const getToken = () => {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
};

async function apiRequest(url, options = {}) {
    const token = getToken();

    const response = await fetch(`${API_BASE}${url}`, {
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    const responseText = await response.text();
    let data = null;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = responseText;
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            (typeof data === 'string' ? data : null) ||
            `Request failed (${response.status})`
        );
    }

    return data;
}

function formatDate(date) {
    if (!date) return '-';

    const parsed = new Date(`${date}`.slice(0, 10) + 'T00:00:00');

    if (Number.isNaN(parsed.getTime())) {
        return String(date);
    }

    return parsed.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function getEmployeeName(leave) {
    return (
        leave?.employeeName ||
        leave?.employee?.name ||
        leave?.employee?.fullName ||
        leave?.employee?.firstName ||
        leave?.user?.name ||
        leave?.user?.fullName ||
        leave?.name ||
        'Employee'
    );
}

function getEmployeeEmail(leave) {
    return (
        leave?.employeeEmail ||
        leave?.employee?.email ||
        leave?.user?.email ||
        leave?.email ||
        ''
    );
}

function getStatus(leave) {
    return String(leave?.status || 'PENDING').toUpperCase();
}

function getLeaveId(leave) {
    return leave?.id ?? leave?.leaveId;
}

function getLeaveType(leave) {
    return leave?.leaveType || leave?.type || 'Leave';
}

function getReason(leave) {
    return leave?.reason || leave?.description || 'No reason provided';
}

function extractLeaves(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.leaves)) return response.leaves;
    if (Array.isArray(response?.requests)) return response.requests;

    return [];
}

const StatusBadge = ({ status }) => {
    const styles = {
        PENDING: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        APPROVED: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        REJECTED: 'bg-red-500/10 text-red-500 border-red-500/20',
        CANCELLED: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                styles[status] || styles.PENDING
            }`}
        >
            {status}
        </span>
    );
};

export default function AdminLeaveManagement() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('ALL');
    const [processingId, setProcessingId] = useState(null);
    const [reviewComments, setReviewComments] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    const fetchLeaves = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError('');

        try {
            const response = await apiRequest('/api/leaves/admin/all');
            setLeaves(extractLeaves(response));
        } catch (err) {
            console.error('Failed to fetch leave requests:', err);
            setError(err.message || 'Unable to load leave requests.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchLeaves();
    }, [fetchLeaves]);

    const handleReview = async (leave, decision) => {
        const id = getLeaveId(leave);

        if (id == null) {
            setError('Leave request ID is missing.');
            return;
        }

        if (processingId !== null) return;

        const employeeName = getEmployeeName(leave);

        const confirmed = window.confirm(
            `Are you sure you want to ${decision.toLowerCase()} leave for ${employeeName}?`
        );

        if (!confirmed) return;

        setProcessingId(id);
        setError('');
        setSuccessMessage('');

        try {
            const comment = reviewComments[id] || '';

            await apiRequest(
                `/api/leaves/admin/${encodeURIComponent(id)}/review?decision=${encodeURIComponent(decision)}`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({
                        reviewComment: comment,
                    }),
                }
            );

            setSuccessMessage(
                `Leave request ${decision.toLowerCase()} successfully.`
            );

            setReviewComments((previous) => {
                const updated = { ...previous };
                delete updated[id];
                return updated;
            });

            await fetchLeaves(true);
        } catch (err) {
            console.error('Leave review failed:', err);
            setError(err.message || 'Failed to review leave request.');
        } finally {
            setProcessingId(null);
        }
    };

    const safeLeaves = Array.isArray(leaves) ? leaves : [];

    const filteredLeaves = safeLeaves.filter((leave) => {
        if (filter === 'ALL') return true;
        return getStatus(leave) === filter;
    });

    const pendingCount = safeLeaves.filter(
        (leave) => getStatus(leave) === 'PENDING'
    ).length;

    const approvedCount = safeLeaves.filter(
        (leave) => getStatus(leave) === 'APPROVED'
    ).length;

    const rejectedCount = safeLeaves.filter(
        (leave) => getStatus(leave) === 'REJECTED'
    ).length;

    const filters = [
        { key: 'ALL', label: 'All Requests', count: safeLeaves.length },
        { key: 'PENDING', label: 'Pending', count: pendingCount },
        { key: 'APPROVED', label: 'Approved', count: approvedCount },
        { key: 'REJECTED', label: 'Rejected', count: rejectedCount },
    ];

    return (
        <div className="w-full space-y-6 p-4 md:p-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Leave Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Manage and review employee leave requests.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchLeaves(true)}
                    disabled={refreshing || loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Requests"
                    value={safeLeaves.length}
                    icon={<FileText size={20} />}
                    color="blue"
                />

                <StatCard
                    title="Pending"
                    value={pendingCount}
                    icon={<Clock size={20} />}
                    color="amber"
                />

                <StatCard
                    title="Approved"
                    value={approvedCount}
                    icon={<CheckCircle2 size={20} />}
                    color="green"
                />

                <StatCard
                    title="Rejected"
                    value={rejectedCount}
                    icon={<XCircle size={20} />}
                    color="red"
                />
            </div>

            {/* Messages */}
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
                >
                    {error}
                </div>
            )}

            {successMessage && (
                <div
                    role="status"
                    className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-500"
                >
                    {successMessage}
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                {filters.map((item) => (
                    <button
                        type="button"
                        key={item.key}
                        onClick={() => setFilter(item.key)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            filter === item.key
                                ? 'bg-blue-600 text-white'
                                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                        }`}
                    >
                        {item.label}

                        <span className="ml-2 opacity-75">
                            {item.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Leave Requests */}
            {loading ? (
                <div className="flex min-h-[250px] items-center justify-center">
                    <div className="flex items-center gap-3 text-gray-500">
                        <RefreshCw size={20} className="animate-spin" />
                        Loading leave requests...
                    </div>
                </div>
            ) : filteredLeaves.length === 0 ? (
                <div className="rounded-xl border border-gray-200 bg-white py-16 text-center dark:border-gray-700 dark:bg-gray-800">
                    <CalendarDays
                        size={42}
                        className="mx-auto mb-3 text-gray-400"
                    />

                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        No leave requests found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {filter === 'ALL'
                            ? 'Employee leave requests will appear here.'
                            : `There are no ${filter.toLowerCase()} requests.`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredLeaves.map((leave, index) => {
                        const id = getLeaveId(leave);
                        const status = getStatus(leave);
                        const isPending = status === 'PENDING';
                        const isProcessing = processingId === id;

                        const uniqueKey =
                            id ?? `${getEmployeeName(leave)}-${leave.startDate ?? 'unknown'}-${index}`;

                        return (
                            <div
                                key={uniqueKey}
                                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
                            >
                                <div className="p-5">

                                    {/* Employee & Status */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                                                <User size={20} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                                    {getEmployeeName(leave)}
                                                </h3>

                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {getEmployeeEmail(leave)}
                                                </p>

                                                <p className="mt-1 text-sm font-medium text-blue-500">
                                                    {getLeaveType(leave)}
                                                </p>
                                            </div>
                                        </div>

                                        <StatusBadge status={status} />
                                    </div>

                                    {/* Dates */}
                                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <InfoItem
                                            label="Start Date"
                                            value={formatDate(leave.startDate)}
                                            icon={<CalendarDays size={16} />}
                                        />

                                        <InfoItem
                                            label="End Date"
                                            value={formatDate(leave.endDate)}
                                            icon={<CalendarDays size={16} />}
                                        />

                                        <InfoItem
                                            label="Duration"
                                            value={
                                                leave.totalDays != null
                                                    ? `${leave.totalDays} day(s)`
                                                    : leave.days != null
                                                        ? `${leave.days} day(s)`
                                                        : '-'
                                            }
                                            icon={<Clock size={16} />}
                                        />
                                    </div>

                                    {/* Reason */}
                                    <div className="mt-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/40">
                                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Leave Reason
                                        </p>

                                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                                            {getReason(leave)}
                                        </p>
                                    </div>

                                    {/* Review comment */}
                                    {isPending && id != null && (
                                        <div className="mt-4">
                                            <label
                                                htmlFor={`review-comment-${id}`}
                                                className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                                            >
                                                <MessageSquare size={15} />
                                                Admin Comment (optional)
                                            </label>

                                            <textarea
                                                id={`review-comment-${id}`}
                                                value={reviewComments[id] || ''}
                                                onChange={(event) =>
                                                    setReviewComments((previous) => ({
                                                        ...previous,
                                                        [id]: event.target.value,
                                                    }))
                                                }
                                                rows={2}
                                                disabled={isProcessing}
                                                placeholder="Add a comment..."
                                                className="w-full resize-y rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            />
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {isPending && (
                                        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleReview(leave, 'REJECTED')
                                                }
                                                disabled={processingId !== null || id == null}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                                            >
                                                {isProcessing ? (
                                                    <RefreshCw size={16} className="animate-spin" />
                                                ) : (
                                                    <XCircle size={16} />
                                                )}
                                                Reject
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleReview(leave, 'APPROVED')
                                                }
                                                disabled={processingId !== null || id == null}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                            >
                                                {isProcessing ? (
                                                    <RefreshCw
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <CheckCircle2 size={16} />
                                                )}
                                                Approve
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-500',
        amber: 'bg-amber-500/10 text-amber-500',
        green: 'bg-emerald-500/10 text-emerald-500',
        red: 'bg-red-500/10 text-red-500',
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        {value}
                    </p>
                </div>

                <div className={`rounded-lg p-3 ${colors[color] || colors.blue}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

function InfoItem({ label, value, icon }) {
    return (
        <div className="rounded-lg border border-gray-100 p-3 dark:border-gray-700">
            <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                {icon}
                {label}
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                {value}
            </p>
        </div>
    );
}
