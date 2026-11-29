
import React, { useCallback, useEffect, useState } from 'react';

import {
    checkIn,
    checkOut,
    getMyAttendance,
    getAttendanceByDate,
} from '../services/employeeApi.jsx';

import {
    Clock,
    CalendarDays,
    LogIn,
    LogOut,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

const getToday = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const getRecordDate = (record) => {
    const value =
        record?.attendanceDate ??
        record?.date ??
        record?.day ??
        record?.createdAt ??
        record?.checkInTime ??
        record?.checkIn;

    if (!value) return '';

    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.substring(0, 10);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const getCheckIn = (record) =>
    record?.checkInTime ??
    record?.checkIn ??
    record?.checkInAt ??
    record?.inTime ??
    null;

const getCheckOut = (record) =>
    record?.checkOutTime ??
    record?.checkOut ??
    record?.checkOutAt ??
    record?.outTime ??
    null;

const normalizeRecords = (response) => {
    if (Array.isArray(response)) return response;

    if (!response || typeof response !== 'object') return [];

    const possibleArrays = [
        response.data,
        response.records,
        response.content,
        response.attendance,
        response.results,
        response.attendanceRecords,
    ];

    for (const value of possibleArrays) {
        if (Array.isArray(value)) return value;
    }

    if (response.data && typeof response.data === 'object') {
        return normalizeRecords(response.data);
    }

    if (
        response.attendanceDate ||
        response.date ||
        response.checkInTime ||
        response.checkIn
    ) {
        return [response];
    }

    return [];
};

const formatTime = (value) => {
    if (!value) return '--';

    // Supports Java LocalTime:
    // 09:30, 09:30:00, 09:30:00.123456
    if (
        typeof value === 'string' &&
        /^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value)
    ) {
        const [timePart] = value.split('.');
        const [hours, minutes, seconds = '00'] = timePart.split(':');

        const hour = Number(hours);
        const minute = Number(minutes);
        const second = Number(seconds);

        if (
            hour > 23 ||
            minute > 59 ||
            second > 59
        ) {
            return value;
        }

        return new Date(
            2000,
            0,
            1,
            hour,
            minute,
            second
        ).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

const formatDate = (date) => {
    if (!date) return '--';

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
        return String(date);
    }

    return parsed.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const calculateWorkingMinutes = (record) => {
    if (!record) return null;

    if (record.workingMinutes != null) {
        const minutes = Number(record.workingMinutes);

        return Number.isFinite(minutes)
            ? Math.max(0, minutes)
            : null;
    }

    if (record.totalMinutes != null) {
        const minutes = Number(record.totalMinutes);

        return Number.isFinite(minutes)
            ? Math.max(0, minutes)
            : null;
    }

    const start = getCheckIn(record);
    const end = getCheckOut(record);

    if (!start || !end) return null;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        return null;
    }

    return Math.max(
        0,
        Math.floor((endDate - startDate) / 60000)
    );
};

const formatWorkingHours = (minutes) => {
    if (minutes == null || !Number.isFinite(Number(minutes))) {
        return '--';
    }

    const total = Math.max(0, Number(minutes));
    const hours = Math.floor(total / 60);
    const remainingMinutes = Math.floor(total % 60);

    return `${hours}h ${remainingMinutes}m`;
};

const getAttendanceStatus = (record) => {
    if (record?.status) {
        return String(record.status).toUpperCase();
    }

    if (getCheckOut(record)) return 'COMPLETED';
    if (getCheckIn(record)) return 'PRESENT';

    return 'UNKNOWN';
};

const getErrorMessage = (error, fallback) => {
    if (typeof error?.message === 'string' && error.message.trim()) {
        return error.message;
    }

    return fallback;
};

export default function Attendance({ isAdmin = false }) {
    const [records, setRecords] = useState([]);
    const [selectedDate, setSelectedDate] = useState(getToday());
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeAction, setActiveAction] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadAttendance = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = isAdmin
                ? await getAttendanceByDate(selectedDate)
                : await getMyAttendance();

            setRecords(normalizeRecords(response));
        } catch (err) {
            console.error('Failed to load attendance:', err);
            setError(
                getErrorMessage(err, 'Failed to load attendance.')
            );
        } finally {
            setLoading(false);
        }
    }, [isAdmin, selectedDate]);

    useEffect(() => {
        loadAttendance();
    }, [loadAttendance]);

    const today = getToday();

    const safeRecords = Array.isArray(records) ? records : [];

    const todayRecord = safeRecords.find(
        (record) => getRecordDate(record) === today
    );

    const selectedDateRecord = safeRecords.find(
        (record) => getRecordDate(record) === selectedDate
    );

    const activeRecord = isAdmin
        ? selectedDateRecord
        : todayRecord;

    const hasCheckedIn = Boolean(getCheckIn(activeRecord));
    const hasCheckedOut = Boolean(getCheckOut(activeRecord));

    const handleCheckIn = async () => {
        if (actionLoading || loading || hasCheckedIn) return;

        setActionLoading(true);
        setActiveAction('checkin');
        setError('');
        setSuccess('');

        try {
            await checkIn();

            setSuccess('Check-in recorded successfully!');

            await loadAttendance();
        } catch (err) {
            console.error('Check-in failed:', err);
            setError(
                getErrorMessage(err, 'Check-in failed.')
            );
        } finally {
            setActionLoading(false);
            setActiveAction('');
        }
    };

    const handleCheckOut = async () => {
        if (
            actionLoading ||
            loading ||
            !hasCheckedIn ||
            hasCheckedOut
        ) {
            return;
        }

        setActionLoading(true);
        setActiveAction('checkout');
        setError('');
        setSuccess('');

        try {
            await checkOut();

            setSuccess('Check-out recorded successfully!');

            await loadAttendance();
        } catch (err) {
            console.error('Check-out failed:', err);
            setError(
                getErrorMessage(err, 'Check-out failed.')
            );
        } finally {
            setActionLoading(false);
            setActiveAction('');
        }
    };

    const totalRecords = safeRecords.length;

    const checkedInCount = safeRecords.filter(
        (record) => Boolean(getCheckIn(record))
    ).length;

    const completedCount = safeRecords.filter(
        (record) =>
            Boolean(getCheckIn(record)) &&
            Boolean(getCheckOut(record))
    ).length;

    const cardStyle = {
        background: 'var(--bg-card, var(--card-bg, #ffffff))',
        border: '1px solid var(--border, var(--border-color, #e5e7eb))',
        borderRadius: '14px',
        padding: '20px',
        color: 'var(--text-primary, #111827)',
    };

    const buttonStyle = {
        border: 'none',
        borderRadius: '10px',
        padding: '12px 18px',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        color: '#ffffff',
    };

    return (
        <div style={{ padding: '24px', width: '100%' }}>

            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                    marginBottom: '24px',
                }}
            >
                <div>
                    <h1 style={{ margin: 0, fontSize: '26px' }}>
                        Attendance Management
                    </h1>

                    <p style={{ marginTop: '6px', opacity: 0.7 }}>
                        Track attendance, check-in, check-out and working hours.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadAttendance}
                    disabled={loading || actionLoading}
                    style={{
                        ...buttonStyle,
                        background: '#64748b',
                        opacity: loading || actionLoading ? 0.7 : 1,
                    }}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <div
                    style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        background: '#fee2e2',
                        color: '#991b1b',
                        marginBottom: '16px',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                    }}
                    role="alert"
                >
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div
                    style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        background: '#dcfce7',
                        color: '#166534',
                        marginBottom: '16px',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                    }}
                    role="status"
                >
                    <CheckCircle2 size={18} />
                    {success}
                </div>
            )}

            {/* Admin Date Filter */}
            {isAdmin && (
                <div style={{ ...cardStyle, marginBottom: '20px' }}>
                    <label
                        htmlFor="attendance-date-filter"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: 600,
                            marginBottom: '10px',
                        }}
                    >
                        <CalendarDays size={18} />
                        Filter attendance by date
                    </label>

                    <input
                        id="attendance-date-filter"
                        type="date"
                        value={selectedDate}
                        onChange={(event) =>
                            setSelectedDate(event.target.value)
                        }
                        style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border, #cbd5e1)',
                            maxWidth: '250px',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-primary, #111827)',
                        }}
                    />
                </div>
            )}

            {/* Employee Attendance Actions */}
            {!isAdmin && (
                <div style={{ ...cardStyle, marginBottom: '20px' }}>
                    <h2 style={{ marginTop: 0, fontSize: '18px' }}>
                        Today's Attendance
                    </h2>

                    <div
                        style={{
                            display: 'flex',
                            gap: '20px',
                            flexWrap: 'wrap',
                            marginBottom: '20px',
                        }}
                    >
                        <div>
                            <div style={labelStyle}>Date</div>
                            <strong>{formatDate(today)}</strong>
                        </div>

                        <div>
                            <div style={labelStyle}>Check-in</div>
                            <strong>
                                {formatTime(getCheckIn(todayRecord))}
                            </strong>
                        </div>

                        <div>
                            <div style={labelStyle}>Check-out</div>
                            <strong>
                                {formatTime(getCheckOut(todayRecord))}
                            </strong>
                        </div>

                        <div>
                            <div style={labelStyle}>Working hours</div>
                            <strong>
                                {formatWorkingHours(
                                    calculateWorkingMinutes(todayRecord)
                                )}
                            </strong>
                        </div>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            gap: '12px',
                            flexWrap: 'wrap',
                        }}
                    >
                        <button
                            type="button"
                            onClick={handleCheckIn}
                            disabled={
                                actionLoading ||
                                hasCheckedIn ||
                                loading
                            }
                            style={{
                                ...buttonStyle,
                                background: hasCheckedIn
                                    ? '#94a3b8'
                                    : '#16a34a',
                                cursor: hasCheckedIn
                                    ? 'not-allowed'
                                    : 'pointer',
                                opacity: actionLoading ? 0.7 : 1,
                            }}
                        >
                            <LogIn size={18} />

                            {activeAction === 'checkin'
                                ? 'Checking In...'
                                : hasCheckedIn
                                    ? 'Checked In'
                                    : 'Check In'}
                        </button>

                        <button
                            type="button"
                            onClick={handleCheckOut}
                            disabled={
                                actionLoading ||
                                !hasCheckedIn ||
                                hasCheckedOut ||
                                loading
                            }
                            style={{
                                ...buttonStyle,
                                background:
                                    !hasCheckedIn || hasCheckedOut
                                        ? '#94a3b8'
                                        : '#ea580c',
                                cursor:
                                    !hasCheckedIn || hasCheckedOut
                                        ? 'not-allowed'
                                        : 'pointer',
                                opacity: actionLoading ? 0.7 : 1,
                            }}
                        >
                            <LogOut size={18} />

                            {activeAction === 'checkout'
                                ? 'Checking Out...'
                                : hasCheckedOut
                                    ? 'Checked Out'
                                    : 'Check Out'}
                        </button>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '16px',
                    marginBottom: '20px',
                }}
            >
                <div style={cardStyle}>
                    <CalendarDays size={22} color="#6366f1" />
                    <p style={labelStyle}>Total Records</p>
                    <h2 style={{ margin: 0 }}>{totalRecords}</h2>
                </div>

                <div style={cardStyle}>
                    <LogIn size={22} color="#16a34a" />
                    <p style={labelStyle}>Checked In</p>
                    <h2 style={{ margin: 0 }}>{checkedInCount}</h2>
                </div>

                <div style={cardStyle}>
                    <Clock size={22} color="#ea580c" />
                    <p style={labelStyle}>Completed</p>
                    <h2 style={{ margin: 0 }}>{completedCount}</h2>
                </div>
            </div>

            {/* Attendance Table */}
            <div style={{ ...cardStyle, overflowX: 'auto' }}>
                <h2 style={{ marginTop: 0, fontSize: '18px' }}>
                    {isAdmin
                        ? 'Attendance Records'
                        : 'My Attendance History'}
                </h2>

                {loading ? (
                    <p>Loading attendance...</p>
                ) : safeRecords.length === 0 ? (
                    <p style={{ opacity: 0.7 }}>
                        No attendance records found.
                    </p>
                ) : (
                    <table
                        style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            minWidth: '700px',
                        }}
                    >
                        <thead>
                        <tr style={{ textAlign: 'left' }}>
                            {isAdmin && (
                                <th style={thStyle}>Employee</th>
                            )}
                            <th style={thStyle}>Date</th>
                            <th style={thStyle}>Check-in</th>
                            <th style={thStyle}>Check-out</th>
                            <th style={thStyle}>Working Hours</th>
                            <th style={thStyle}>Status</th>
                        </tr>
                        </thead>

                        <tbody>
                        {safeRecords.map((record, index) => {
                            const status = getAttendanceStatus(record);

                            return (
                                <tr key={record.id ?? index}>
                                    {isAdmin && (
                                        <td style={tdStyle}>
                                            <strong>
                                                {record.employeeName ||
                                                    record.employee?.name ||
                                                    'Employee'}
                                            </strong>

                                            <div
                                                style={{
                                                    fontSize: '12px',
                                                    opacity: 0.7,
                                                    marginTop: '4px',
                                                }}
                                            >
                                                {record.employeeEmail ||
                                                    record.employee?.email ||
                                                    ''}
                                            </div>
                                        </td>
                                    )}

                                    <td style={tdStyle}>
                                        {formatDate(
                                            getRecordDate(record)
                                        )}
                                    </td>

                                    <td style={tdStyle}>
                                        {formatTime(getCheckIn(record))}
                                    </td>

                                    <td style={tdStyle}>
                                        {formatTime(getCheckOut(record))}
                                    </td>

                                    <td style={tdStyle}>
                                        {formatWorkingHours(
                                            calculateWorkingMinutes(record)
                                        )}
                                    </td>

                                    <td style={tdStyle}>
                                            <span
                                                style={{
                                                    padding: '5px 10px',
                                                    borderRadius: '20px',
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    background:
                                                        status === 'PRESENT' ||
                                                        status === 'COMPLETED'
                                                            ? '#dcfce7'
                                                            : status === 'ABSENT'
                                                                ? '#fee2e2'
                                                                : '#fef3c7',
                                                    color:
                                                        status === 'PRESENT' ||
                                                        status === 'COMPLETED'
                                                            ? '#166534'
                                                            : status === 'ABSENT'
                                                                ? '#991b1b'
                                                                : '#92400e',
                                                }}
                                            >
                                                {status}
                                            </span>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const labelStyle = {
    opacity: 0.7,
    marginBottom: '6px',
    color: 'var(--text-secondary, #64748b)',
};

const thStyle = {
    padding: '12px',
    borderBottom: '1px solid var(--border, #e5e7eb)',
    fontSize: '13px',
    color: 'var(--text-secondary, #64748b)',
    whiteSpace: 'nowrap',
};

const tdStyle = {
    padding: '14px 12px',
    borderBottom: '1px solid var(--border, #e5e7eb)',
    fontSize: '14px',
    color: 'var(--text-primary, #111827)',
};
