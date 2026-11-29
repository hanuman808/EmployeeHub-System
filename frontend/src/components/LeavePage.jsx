import React, { useState, useMemo } from 'react';
import {
    CalendarDays,
    Plus,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    Trash2,
    Send,
    Wallet,
} from 'lucide-react';

const LeavePage = ({
                       leaveRequests = [],
                       leaveBalance = {
                           total: 12,
                           used: 0,
                           pending: 0,
                           available: 12,
                       },
                       onApplyLeave,
                       onCancelLeave,
                       loading = false,
                   }) => {
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        leaveType: 'CASUAL',
        startDate: '',
        endDate: '',
        reason: '',
    });

    const [localRequests, setLocalRequests] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const requests = useMemo(
        () => [...localRequests, ...leaveRequests],
        [localRequests, leaveRequests]
    );

    // Today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Calculate working days excluding Saturday and Sunday
    const calculateDays = (start, end) => {
        if (!start || !end) return 0;

        const startDate = new Date(`${start}T00:00:00`);
        const endDate = new Date(`${end}T00:00:00`);

        if (endDate < startDate) return 0;

        let days = 0;
        const current = new Date(startDate);

        while (current <= endDate) {
            const day = current.getDay();

            if (day !== 0 && day !== 6) {
                days++;
            }

            current.setDate(current.getDate() + 1);
        }

        return days;
    };

    const requestedDays = calculateDays(
        formData.startDate,
        formData.endDate
    );

    // Handle general form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError('');
    };

    // Handle Start Date
    const handleStartDateChange = (e) => {
        const selectedDate = e.target.value;

        setFormData((previous) => ({
            ...previous,
            startDate: selectedDate,

            // Reset end date if it is before the new start date
            endDate:
                previous.endDate &&
                previous.endDate >= selectedDate
                    ? previous.endDate
                    : '',
        }));

        setError('');
    };

    // Submit Leave Application
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        if (!formData.startDate || !formData.endDate) {
            setError('Please select both start and end dates.');
            return;
        }

        if (formData.endDate < formData.startDate) {
            setError('End date cannot be before start date.');
            return;
        }

        if (!formData.reason.trim()) {
            setError('Please enter a reason for your leave.');
            return;
        }

        if (requestedDays <= 0) {
            setError('Selected date range contains no working days.');
            return;
        }

        const payload = {
            leaveType: formData.leaveType,
            startDate: formData.startDate,
            endDate: formData.endDate,
            totalDays: requestedDays,
            reason: formData.reason.trim(),
        };

        try {
            if (onApplyLeave) {
                await onApplyLeave(payload);
            } else {
                setLocalRequests((previous) => [
                    {
                        id: Date.now(),
                        ...payload,
                        status: 'PENDING',
                        appliedDate: new Date()
                            .toISOString()
                            .split('T')[0],
                    },
                    ...previous,
                ]);
            }

            setMessage('Leave request submitted successfully.');

            setFormData({
                leaveType: 'CASUAL',
                startDate: '',
                endDate: '',
                reason: '',
            });

            setShowForm(false);
        } catch (err) {
            setError(
                err?.message || 'Unable to submit leave request.'
            );
        }
    };

    // Cancel Leave Request
    const handleCancel = async (request) => {
        if (request.status !== 'PENDING') {
            return;
        }

        try {
            if (onCancelLeave) {
                await onCancelLeave(request.id);
            } else {
                setLocalRequests((previous) =>
                    previous.filter(
                        (item) => item.id !== request.id
                    )
                );
            }

            setMessage('Leave request cancelled.');
        } catch (err) {
            setError(
                err?.message || 'Unable to cancel leave request.'
            );
        }
    };

    // Status styling
    const getStatusStyle = (status) => {
        switch (String(status).toUpperCase()) {
            case 'APPROVED':
                return {
                    color: '#059669',
                    background: 'rgba(5,150,105,0.10)',
                };

            case 'REJECTED':
                return {
                    color: '#DC2626',
                    background: 'rgba(220,38,38,0.10)',
                };

            case 'CANCELLED':
                return {
                    color: '#64748B',
                    background: 'rgba(100,116,139,0.10)',
                };

            default:
                return {
                    color: '#D97706',
                    background: 'rgba(217,119,6,0.10)',
                };
        }
    };

    // Status icons
    const getStatusIcon = (status) => {
        switch (String(status).toUpperCase()) {
            case 'APPROVED':
                return <CheckCircle2 size={14} />;

            case 'REJECTED':
                return <XCircle size={14} />;

            default:
                return <Clock size={14} />;
        }
    };

    // Format Leave Type
    const formatLeaveType = (type) => {
        return String(type || 'CASUAL')
            .replaceAll('_', ' ')
            .replaceAll('-', ' ')
            .toLowerCase()
            .replace(/\b\w/g, (letter) => letter.toUpperCase());
    };

    // Format Date
    const formatDate = (date) => {
        if (!date) return '--';

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            'en-IN',
            {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }
        );
    };

    // Leave Balance Cards
    const balanceCards = [
        {
            label: 'Total Leave',
            value: leaveBalance?.total ?? 0,
            icon: Wallet,
            color: '#4F46E5',
            bg: 'rgba(79,70,229,0.10)',
        },
        {
            label: 'Used Leave',
            value: leaveBalance?.used ?? 0,
            icon: CalendarDays,
            color: '#DC2626',
            bg: 'rgba(220,38,38,0.10)',
        },
        {
            label: 'Pending Requests',
            value: leaveBalance?.pending ?? 0,
            icon: Clock,
            color: '#D97706',
            bg: 'rgba(217,119,6,0.10)',
        },
        {
            label: 'Available Leave',
            value: leaveBalance?.available ?? 0,
            icon: CheckCircle2,
            color: '#059669',
            bg: 'rgba(5,150,105,0.10)',
        },
    ];

    return (
        <>
            <style>{`
                .leave-page {
                    width: 100%;
                    min-height: 100%;
                    padding: 28px;
                    background: var(--bg-main, #F1F5F9);
                    color: var(--text-primary, #0F172A);
                    font-family: var(--font-sans, Arial, sans-serif);
                }

                .leave-page * {
                    box-sizing: border-box;
                }

                .leave-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 18px;
                    margin-bottom: 28px;
                }

                .leave-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin: 0;
                }

                .leave-subtitle {
                    font-size: 14px;
                    color: var(--text-secondary, #64748B);
                    margin: 8px 0 0;
                }

                .leave-primary-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    padding: 12px 18px;
                    background: #4F46E5;
                    color: white;
                    border: none;
                    border-radius: 11px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .leave-primary-button:hover {
                    background: #4338CA;
                    transform: translateY(-1px);
                }

                .leave-primary-button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none;
                }

                .leave-balance-grid {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 18px;
                    margin-bottom: 26px;
                }

                .leave-balance-card {
                    padding: 21px;
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 16px;
                }

                .leave-balance-icon {
                    width: 45px;
                    height: 45px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 13px;
                }

                .leave-balance-label {
                    font-size: 13px;
                    color: var(--text-secondary, #64748B);
                    font-weight: 600;
                    margin: 15px 0 7px;
                }

                .leave-balance-value {
                    font-size: 25px;
                    font-weight: 800;
                    margin: 0;
                }

                .leave-form-card {
                    padding: 25px;
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 18px;
                    margin-bottom: 26px;
                }

                .leave-form-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 14px;
                    margin-bottom: 24px;
                }

                .leave-section-title {
                    font-size: 19px;
                    font-weight: 800;
                    margin: 0;
                }

                .leave-section-subtitle {
                    font-size: 13px;
                    color: var(--text-secondary, #64748B);
                    margin: 7px 0 0;
                }

                .leave-close-button {
                    width: 36px;
                    height: 36px;
                    border: 1px solid var(--border-color, #E2E8F0);
                    background: var(--bg-card, white);
                    border-radius: 10px;
                    cursor: pointer;
                    color: var(--text-secondary, #64748B);
                    font-size: 20px;
                }

                .leave-form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 18px;
                }

                .leave-form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .leave-form-group.full-width {
                    grid-column: 1 / -1;
                }

                .leave-form-label {
                    font-size: 13px;
                    font-weight: 700;
                    color: var(--text-primary, #334155);
                }

                .leave-form-input,
                .leave-form-select,
                .leave-form-textarea {
                    width: 100%;
                    padding: 12px 14px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    border-radius: 10px;
                    background: var(--bg-card, white);
                    color: var(--text-primary, #0F172A);
                    font-size: 14px;
                    outline: none;
                    transition: border 0.2s;
                }

                .leave-form-input:focus,
                .leave-form-select:focus,
                .leave-form-textarea:focus {
                    border-color: #6366F1;
                    box-shadow: 0 0 0 3px rgba(99,102,241,0.10);
                }

                /* Native calendar picker */
                .leave-form-input[type="date"] {
                    cursor: pointer;
                    min-height: 45px;
                }

                .leave-form-input[type="date"]::-webkit-calendar-picker-indicator {
                    cursor: pointer;
                    opacity: 0.85;
                    padding: 3px;
                }

                .leave-form-input[type="date"]:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .leave-form-textarea {
                    min-height: 110px;
                    resize: vertical;
                }

                .leave-days-preview {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 14px;
                    background: rgba(79,70,229,0.06);
                    border: 1px solid rgba(79,70,229,0.12);
                    border-radius: 11px;
                    color: #4F46E5;
                    font-size: 13px;
                    font-weight: 700;
                }

                .leave-form-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-top: 22px;
                }

                .leave-secondary-button {
                    padding: 12px 18px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    background: var(--bg-card, white);
                    color: var(--text-primary, #334155);
                    border-radius: 11px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .leave-message {
                    padding: 13px 15px;
                    border-radius: 10px;
                    font-size: 13px;
                    margin-bottom: 18px;
                }

                .leave-message.success {
                    color: #047857;
                    background: rgba(5,150,105,0.10);
                    border: 1px solid rgba(5,150,105,0.15);
                }

                .leave-message.error {
                    color: #B91C1C;
                    background: rgba(220,38,38,0.08);
                    border: 1px solid rgba(220,38,38,0.15);
                }

                .leave-history-card {
                    padding: 24px;
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 18px;
                }

                .leave-history-header {
                    margin-bottom: 22px;
                }

                .leave-table-wrapper {
                    overflow-x: auto;
                }

                .leave-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 750px;
                }

                .leave-table th {
                    text-align: left;
                    padding: 14px;
                    font-size: 12px;
                    color: var(--text-secondary, #64748B);
                    background: var(--bg-input, #F8FAFC);
                    border-bottom: 1px solid var(--border-color, #E2E8F0);
                }

                .leave-table td {
                    padding: 15px 14px;
                    font-size: 13px;
                    border-bottom: 1px solid var(--border-color, #E2E8F0);
                }

                .leave-status-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 7px 10px;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 800;
                }

                .leave-cancel-button {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 11px;
                    border: 1px solid rgba(220,38,38,0.2);
                    border-radius: 9px;
                    background: rgba(220,38,38,0.06);
                    color: #DC2626;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .leave-cancel-button:hover {
                    background: rgba(220,38,38,0.12);
                }

                .leave-empty-state {
                    text-align: center;
                    padding: 45px 20px;
                    color: var(--text-secondary, #64748B);
                }

                .leave-empty-state svg {
                    opacity: 0.45;
                    margin-bottom: 12px;
                }

                @media (max-width: 1000px) {
                    .leave-balance-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 600px) {
                    .leave-page {
                        padding: 18px;
                    }

                    .leave-title {
                        font-size: 23px;
                    }

                    .leave-balance-grid {
                        grid-template-columns: 1fr;
                        gap: 12px;
                    }

                    .leave-form-grid {
                        grid-template-columns: 1fr;
                    }

                    .leave-form-group.full-width {
                        grid-column: auto;
                    }

                    .leave-form-card,
                    .leave-history-card {
                        padding: 18px;
                    }
                }
            `}</style>

            <div className="leave-page">

                {/* Header */}
                <div className="leave-header">
                    <div>
                        <h1 className="leave-title">
                            Leave Management
                        </h1>

                        <p className="leave-subtitle">
                            Apply for leave and track your requests.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="leave-primary-button"
                        onClick={() => {
                            setShowForm((previous) => !previous);
                            setError('');
                            setMessage('');
                        }}
                    >
                        <Plus size={18} />
                        Apply for Leave
                    </button>
                </div>

                {/* Messages */}
                {message && (
                    <div className="leave-message success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="leave-message error">
                        {error}
                    </div>
                )}

                {/* Leave Balance */}
                <div className="leave-balance-grid">
                    {balanceCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                className="leave-balance-card"
                                key={card.label}
                            >
                                <div
                                    className="leave-balance-icon"
                                    style={{
                                        color: card.color,
                                        background: card.bg,
                                    }}
                                >
                                    <Icon size={22} />
                                </div>

                                <p className="leave-balance-label">
                                    {card.label}
                                </p>

                                <h3 className="leave-balance-value">
                                    {card.value} Days
                                </h3>
                            </div>
                        );
                    })}
                </div>

                {/* Application Form */}
                {showForm && (
                    <section className="leave-form-card">

                        <div className="leave-form-header">
                            <div>
                                <h2 className="leave-section-title">
                                    New Leave Application
                                </h2>

                                <p className="leave-section-subtitle">
                                    Fill in the details to submit your request.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="leave-close-button"
                                onClick={() => setShowForm(false)}
                                aria-label="Close form"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="leave-form-grid">

                                {/* Leave Type */}
                                <div className="leave-form-group">
                                    <label className="leave-form-label">
                                        Leave Type
                                    </label>

                                    <select
                                        className="leave-form-select"
                                        name="leaveType"
                                        value={formData.leaveType}
                                        onChange={handleChange}
                                    >
                                        <option value="CASUAL">
                                            Casual Leave
                                        </option>

                                        <option value="SICK">
                                            Sick Leave
                                        </option>

                                        <option value="ANNUAL">
                                            Annual Leave
                                        </option>

                                        <option value="UNPAID">
                                            Unpaid Leave
                                        </option>

                                        <option value="OTHER">
                                            Other
                                        </option>
                                    </select>
                                </div>

                                {/* Working Days */}
                                <div className="leave-form-group">
                                    <label className="leave-form-label">
                                        Number of Working Days
                                    </label>

                                    <div className="leave-days-preview">
                                        <CalendarDays size={18} />
                                        {requestedDays} working day(s)
                                    </div>
                                </div>

                                {/* Start Date Picker */}
                                <div className="leave-form-group">
                                    <label className="leave-form-label">
                                        Start Date
                                    </label>

                                    <input
                                        type="date"
                                        className="leave-form-input"
                                        name="startDate"
                                        value={formData.startDate}
                                        min={today}
                                        onChange={handleStartDateChange}
                                        required
                                    />
                                </div>

                                {/* End Date Picker */}
                                <div className="leave-form-group">
                                    <label className="leave-form-label">
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        className="leave-form-input"
                                        name="endDate"
                                        value={formData.endDate}
                                        min={
                                            formData.startDate || today
                                        }
                                        onChange={handleChange}
                                        disabled={!formData.startDate}
                                        required
                                    />
                                </div>

                                {/* Reason */}
                                <div className="leave-form-group full-width">
                                    <label className="leave-form-label">
                                        Reason for Leave
                                    </label>

                                    <textarea
                                        className="leave-form-textarea"
                                        name="reason"
                                        value={formData.reason}
                                        onChange={handleChange}
                                        placeholder="Explain why you need leave..."
                                        maxLength={500}
                                        required
                                    />
                                </div>

                            </div>

                            {/* Buttons */}
                            <div className="leave-form-footer">
                                <button
                                    type="button"
                                    className="leave-secondary-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="leave-primary-button"
                                    disabled={loading}
                                >
                                    <Send size={17} />

                                    {loading
                                        ? 'Submitting...'
                                        : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Leave Request History */}
                <section className="leave-history-card">

                    <div className="leave-history-header">
                        <h2 className="leave-section-title">
                            My Leave Requests
                        </h2>

                        <p className="leave-section-subtitle">
                            View the status of all your leave applications.
                        </p>
                    </div>

                    <div className="leave-table-wrapper">
                        <table className="leave-table">
                            <thead>
                            <tr>
                                <th>Leave Type</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Days</th>
                                <th>Applied On</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                            </thead>

                            <tbody>
                            {requests.length > 0 ? (
                                requests.map((request) => (
                                    <tr key={request.id}>
                                        <td>
                                            {formatLeaveType(
                                                request.leaveType
                                            )}
                                        </td>

                                        <td>
                                            {formatDate(
                                                request.startDate
                                            )}
                                        </td>

                                        <td>
                                            {formatDate(
                                                request.endDate
                                            )}
                                        </td>

                                        <td>
                                            {request.totalDays ??
                                                calculateDays(
                                                    request.startDate,
                                                    request.endDate
                                                )}
                                        </td>

                                        <td>
                                            {formatDate(
                                                request.appliedDate ||
                                                request.createdAt
                                            )}
                                        </td>

                                        <td>
                                                <span
                                                    className="leave-status-badge"
                                                    style={getStatusStyle(
                                                        request.status
                                                    )}
                                                >
                                                    {getStatusIcon(
                                                        request.status
                                                    )}

                                                    {request.status ||
                                                        'PENDING'}
                                                </span>
                                        </td>

                                        <td>
                                            {request.status ===
                                            'PENDING' ? (
                                                <button
                                                    type="button"
                                                    className="leave-cancel-button"
                                                    onClick={() =>
                                                        handleCancel(
                                                            request
                                                        )
                                                    }
                                                >
                                                    <Trash2 size={14} />
                                                    Cancel
                                                </button>
                                            ) : (
                                                <span>—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7">
                                        <div className="leave-empty-state">
                                            <FileText size={38} />

                                            <p>
                                                You haven't submitted any
                                                leave requests yet.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>

                </section>
            </div>
        </>
    );
};

export default LeavePage;