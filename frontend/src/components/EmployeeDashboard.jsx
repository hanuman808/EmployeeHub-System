import React, { useState, useEffect } from 'react';
 import {
    CalendarDays,
    ClipboardList,
    UserRound,
    Wallet,
    Clock3,
    CheckCircle2,
    XCircle,
    ArrowRight,
    Briefcase,
    TrendingUp,
    LogOut,
    ChevronRight,
    Sun,
    Moon,
} from 'lucide-react';

const THEME_KEY = 'employeehub-theme';

const getInitialTheme = () => {
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'light' || saved === 'dark') return saved;
    } catch {}

    return 'dark';
};

const EmployeeDashboard = ({
    user,
    leaveBalance = {
        total: 12,
        used: 0,
        pending: 0,
        available: 12,
    },
    recentActivity = [],
    onNavigate,
    onLogout,
}) => {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);

        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch {}
    }, [theme]);

    const toggleTheme = () => {
        setTheme((current) =>
            current === 'dark' ? 'light' : 'dark'
        );
    };

    const displayName =
        user?.name ||
        user?.fullName ||
        user?.email?.split('@')[0] ||
        'Employee';

    const initials = displayName
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatus = (status) => {
        const value = String(status || 'PENDING').toUpperCase();

        if (value === 'APPROVED') {
            return {
                label: 'Approved',
                color: '#10b981',
                icon: CheckCircle2,
            };
        }

        if (value === 'REJECTED') {
            return {
                label: 'Rejected',
                color: '#ef4444',
                icon: XCircle,
            };
        }

        if (value === 'CANCELLED') {
            return {
                label: 'Cancelled',
                color: '#94a3b8',
                icon: XCircle,
            };
        }

        return {
            label: 'Pending',
            color: '#f59e0b',
            icon: Clock3,
        };
    };

    const stats = [
        {
            title: 'Total Leave',
            value: leaveBalance.total ?? 12,
            description: 'Annual allowance',
            icon: CalendarDays,
            color: '#6366f1',
            background: 'rgba(99, 102, 241, 0.12)',
        },
        {
            title: 'Used',
            value: leaveBalance.used ?? 0,
            description: 'Approved leaves',
            icon: CheckCircle2,
            color: '#10b981',
            background: 'rgba(16, 185, 129, 0.12)',
        },
        {
            title: 'Pending',
            value: leaveBalance.pending ?? 0,
            description: 'Awaiting approval',
            icon: Clock3,
            color: '#f59e0b',
            background: 'rgba(245, 158, 11, 0.12)',
        },
        {
            title: 'Available',
            value: leaveBalance.available ?? 12,
            description: 'Remaining balance',
            icon: TrendingUp,
            color: '#3b82f6',
            background: 'rgba(59, 130, 246, 0.12)',
        },
    ];

    const recentLeaves = Array.isArray(recentActivity)
        ? recentActivity.slice(0, 4)
        : [];

    const quickActions = [
        {
            title: 'Attendance',
            description: 'Check your attendance',
            icon: ClipboardList,
            color: '#6366f1',
            page: 'attendance',
        },
        {
            title: 'Apply for Leave',
            description: 'Request time off',
            icon: CalendarDays,
            color: '#10b981',
            page: 'leave',
        },
        {
            title: 'Payslips',
            description: 'View salary details',
            icon: Wallet,
            color: '#f59e0b',
            page: 'payslips',
        },
    ];

    return (
        <div className="employee-dashboard">
            <style>{`

html[data-theme="light"] .employee-dashboard {
 --bg-primary: #f5f7fb;
 --bg-card: #ffffff;
 --bg-hover: #f1f5f9;
 --text-primary: #172033;
 --text-secondary: #64748b;
 --border: #e2e8f0;
 --card-shadow: 0 5px 16px rgba(0,0,0,0.04);
}

html[data-theme="dark"] .employee-dashboard {
 --bg-primary: #0b1120;
 --bg-card: #151e30;
 --bg-hover: #1d2a40;
 --text-primary: #f1f5f9;
 --text-secondary: #9aaac0;
 --border: #28364d;
 --card-shadow: 0 5px 20px rgba(0,0,0,0.18);
}

.employee-dashboard {
 width: 100%;
 min-height: 100%;
 padding: 28px 32px;
 background: var(--bg-primary);
 color: var(--text-primary);
 font-family: inherit;
 box-sizing: border-box;
 transition: background 0.2s, color 0.2s;
}

.employee-dashboard * {
 box-sizing: border-box;
}

.ed-header {
 display: flex;
 justify-content: space-between;
 align-items: center;
 gap: 20px;
 margin-bottom: 28px;
 flex-wrap: wrap;
}

.ed-welcome {
 min-width: 0;
}

.ed-date {
 color: var(--text-secondary);
 font-size: 13px;
 margin-bottom: 8px;
}

.ed-title {
 font-size: clamp(22px, 3vw, 29px);
 font-weight: 750;
 letter-spacing: -0.8px;
 line-height: 1.3;
 margin: 0;
 color: var(--text-primary);
}

.ed-subtitle {
 color: var(--text-secondary);
 font-size: 13px;
 margin-top: 7px;
}

.ed-user-actions {
 display: flex;
 align-items: center;
 gap: 10px;
}

.ed-theme-toggle {
 width: 42px;
 height: 42px;
 display: inline-flex;
 align-items: center;
 justify-content: center;
 border: 1px solid var(--border);
 border-radius: 12px;
 background: var(--bg-card);
 color: var(--text-primary);
 cursor: pointer;
 transition: all 0.2s ease;
}

.ed-theme-toggle:hover {
 background: var(--bg-hover);
 transform: translateY(-1px);
}

.ed-theme-toggle:focus-visible {
 outline: 2px solid #6366f1;
 outline-offset: 3px;
}

.ed-user-chip {
 display: flex;
 align-items: center;
 gap: 11px;
 padding: 9px 13px;
 background: var(--bg-card);
 border: 1px solid var(--border);
 border-radius: 12px;
}

.ed-avatar {
 width: 42px;
 height: 42px;
 display: flex;
 flex-shrink: 0;
 align-items: center;
 justify-content: center;
 border-radius: 12px;
 background: linear-gradient(135deg, #6366f1, #8b5cf6);
 color: #ffffff;
 font-weight: 750;
 font-size: 14px;
}

.ed-user-name {
 font-size: 13px;
 font-weight: 700;
 color: var(--text-primary);
}

.ed-user-role {
 font-size: 11px;
 color: var(--text-secondary);
 margin-top: 3px;
}

.ed-logout {
 display: inline-flex;
 align-items: center;
 justify-content: center;
 gap: 8px;
 padding: 11px 14px;
 border: 1px solid var(--border);
 border-radius: 11px;
 background: var(--bg-card);
 color: var(--text-primary);
 cursor: pointer;
 font-family: inherit;
 font-weight: 600;
 font-size: 12px;
 transition: 0.2s ease;
}

.ed-logout:hover {
 color: #ef4444;
 border-color: #ef4444;
 background: rgba(239, 68, 68, 0.06);
}

.ed-stats {
 display: grid;
 grid-template-columns: repeat(4, minmax(0, 1fr));
 gap: 16px;
 margin-bottom: 26px;
}

.ed-stat {
 padding: 19px;
 background: var(--bg-card);
 border: 1px solid var(--border);
 border-radius: 15px;
 min-width: 0;
 transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.ed-stat:hover {
 transform: translateY(-2px);
 box-shadow: var(--card-shadow);
}

.ed-stat-top {
 display: flex;
 align-items: center;
 justify-content: space-between;
 gap: 10px;
}

.ed-stat-label {
 font-size: 12px;
 font-weight: 600;
 color: var(--text-secondary);
}

.ed-stat-value {
 font-size: 28px;
 font-weight: 750;
 letter-spacing: -0.6px;
 color: var(--text-primary);
 margin-top: 12px;
}

.ed-stat-description {
 font-size: 11px;
 color: var(--text-secondary);
 margin-top: 4px;
}

.ed-stat-icon {
 width: 40px;
 height: 40px;
 border-radius: 12px;
 display: flex;
 align-items: center;
 justify-content: center;
 flex-shrink: 0;
}

.ed-section {
 background: var(--bg-card);
 border: 1px solid var(--border);
 border-radius: 15px;
 padding: 21px;
 margin-bottom: 24px;
}

.ed-section-header {
 display: flex;
 align-items: center;
 justify-content: space-between;
 gap: 12px;
 flex-wrap: wrap;
}

.ed-section-title {
 font-size: 16px;
 font-weight: 700;
 margin: 0;
 color: var(--text-primary);
}

.ed-section-description {
 color: var(--text-secondary);
 font-size: 12px;
 margin-top: 5px;
}

.ed-actions {
 display: grid;
 grid-template-columns: repeat(3, minmax(0, 1fr));
 gap: 13px;
 margin-top: 19px;
}

.ed-action {
 display: flex;
 align-items: center;
 gap: 14px;
 width: 100%;
 padding: 16px;
 text-align: left;
 cursor: pointer;
 border: 1px solid var(--border);
 border-radius: 12px;
 background: var(--bg-card);
 color: var(--text-primary);
 font-family: inherit;
 transition: 0.2s ease;
}

.ed-action:hover {
 border-color: #818cf8;
 background: var(--bg-hover);
 transform: translateY(-2px);
}

.ed-action-icon {
 width: 42px;
 height: 42px;
 display: flex;
 align-items: center;
 justify-content: center;
 flex-shrink: 0;
 border-radius: 12px;
}

.ed-action-title {
 font-size: 13px;
 font-weight: 700;
 color: var(--text-primary);
}

.ed-action-description {
 color: var(--text-secondary);
 font-size: 11px;
 margin-top: 4px;
}

.ed-action-arrow {
 margin-left: auto;
 color: var(--text-secondary);
 flex-shrink: 0;
}

.ed-bottom {
 display: grid;
 grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
 gap: 20px;
 align-items: stretch;
}

.ed-bottom .ed-section {
 margin-bottom: 0;
 min-width: 0;
}

.ed-view-all {
 display: flex;
 align-items: center;
 gap: 5px;
 border: none;
 background: transparent;
 color: #818cf8;
 font-size: 12px;
 font-weight: 650;
 cursor: pointer;
 font-family: inherit;
}

.ed-view-all:hover {
 color: #6366f1;
}

.ed-leave-list {
 display: flex;
 flex-direction: column;
 gap: 10px;
 margin-top: 19px;
}

.ed-leave-item {
 display: flex;
 align-items: center;
 justify-content: space-between;
 gap: 12px;
 padding: 13px 14px;
 border: 1px solid var(--border);
 border-radius: 11px;
 background: var(--bg-card);
 flex-wrap: wrap;
}

.ed-leave-name {
 color: var(--text-primary);
 font-size: 13px;
 font-weight: 650;
}

.ed-leave-date {
 color: var(--text-secondary);
 font-size: 11px;
 margin-top: 5px;
}

.ed-leave-days {
 color: var(--text-secondary);
 font-size: 11px;
 margin-top: 4px;
}

.ed-status {
 display: inline-flex;
 align-items: center;
 gap: 5px;
 border-radius: 20px;
 padding: 6px 9px;
 font-size: 11px;
 font-weight: 650;
 white-space: nowrap;
}

.ed-empty {
 text-align: center;
 padding: 34px 12px 24px;
 color: var(--text-secondary);
}

.ed-empty-icon {
 width: 52px;
 height: 52px;
 display: flex;
 align-items: center;
 justify-content: center;
 margin: 0 auto 12px;
 border-radius: 15px;
 background: var(--bg-hover);
}

.ed-empty-text {
 font-size: 13px;
 margin: 0;
}

.ed-apply-button {
 margin-top: 15px;
 display: inline-flex;
 align-items: center;
 gap: 7px;
 padding: 10px 15px;
 border: none;
 border-radius: 9px;
 background: #6366f1;
 color: white;
 font-size: 12px;
 font-weight: 650;
 cursor: pointer;
 font-family: inherit;
}

.ed-apply-button:hover {
 background: #4f46e5;
}

.ed-info-profile {
 display: flex;
 align-items: center;
 gap: 13px;
 padding: 15px;
 margin: 17px 0;
 border-radius: 12px;
 border: 1px solid var(--border);
 background: var(--bg-hover);
}

.ed-info-name {
 font-size: 14px;
 font-weight: 700;
 color: var(--text-primary);
}

.ed-info-role {
 color: var(--text-secondary);
 font-size: 11px;
 margin-top: 4px;
}

.ed-info-list {
 display: flex;
 flex-direction: column;
 gap: 16px;
}

.ed-info-item {
 display: flex;
 align-items: center;
 gap: 12px;
}

.ed-info-icon {
 width: 36px;
 height: 36px;
 display: flex;
 align-items: center;
 justify-content: center;
 border-radius: 10px;
 background: rgba(99, 102, 241, 0.10);
 color: #818cf8;
 flex-shrink: 0;
}

.ed-info-label {
 font-size: 11px;
 color: var(--text-secondary);
}

.ed-info-value {
 color: var(--text-primary);
 font-size: 13px;
 font-weight: 650;
 margin-top: 4px;
 word-break: break-word;
}

.ed-profile-button {
 width: 100%;
 display: flex;
 align-items: center;
 justify-content: center;
 gap: 8px;
 margin-top: 20px;
 padding: 11px 14px;
 border: 1px solid var(--border);
 border-radius: 10px;
 background: var(--bg-card);
 color: var(--text-primary);
 font-size: 12px;
 font-weight: 650;
 cursor: pointer;
 font-family: inherit;
 transition: 0.2s ease;
}

.ed-profile-button:hover {
 border-color: #818cf8;
 background: var(--bg-hover);
}

@media (max-width: 1100px) {
.ed-stats {
  grid-template-columns: repeat(2, minmax(0, 1fr));
 }

.ed-bottom {
  grid-template-columns: 1fr;
 }
}

@media (max-width: 750px) {
.employee-dashboard {
  padding: 20px;
 }

.ed-actions {
  grid-template-columns: 1fr;
 }

.ed-action {
  padding: 14px;
 }
}

@media (max-width: 500px) {
.employee-dashboard {
  padding: 14px;
 }

.ed-header {
  margin-bottom: 20px;
 }

.ed-title {
  font-size: 22px;
 }

.ed-user-actions {
  width: 100%;
 }

.ed-user-chip {
  flex: 1;
 }

.ed-logout {
  padding: 11px;
 }

.ed-logout-text {
  display: none;
 }

.ed-stats {
  gap: 10px;
  margin-bottom: 20px;
 }

.ed-stat {
  padding: 14px;
 }

.ed-stat-value {
  font-size: 24px;
 }

.ed-stat-icon {
  width: 34px;
  height: 34px;
 }

.ed-section {
  padding: 16px;
  margin-bottom: 18px;
 }

.ed-bottom {
  gap: 16px;
 }
}
`}</style>

            {}
            <header className="ed-header">
                <div className="ed-welcome">
                    <div className="ed-date">{today}</div>

                    <h1 className="ed-title">
                        Welcome back, {displayName} 👋
                    </h1>

                    <div className="ed-subtitle">
                        Here's what's happening in your workspace today.
                    </div>
                </div>

                <div className="ed-user-actions">

                    {}
                    <button
                        type="button"
                        className="ed-theme-toggle"
                        onClick={toggleTheme}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? (
                            <Sun size={19} />
                        ) : (
                            <Moon size={19} />
                        )}
                    </button>

                    <div className="ed-user-chip">
                        <div className="ed-avatar">{initials}</div>

                        <div>
                            <div className="ed-user-name">{displayName}</div>
                            <div className="ed-user-role">
                                {user?.role || 'EMPLOYEE'}
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ed-logout"
                        onClick={onLogout}
                        title="Logout"
                    >
                        <LogOut size={17} />
                        <span className="ed-logout-text">Logout</span>
                    </button>
                </div>
            </header>

            {}
            <section className="ed-stats">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="ed-stat" key={stat.title}>
                            <div className="ed-stat-top">
                                <div className="ed-stat-label">
                                    {stat.title}
                                </div>

                                <div
                                    className="ed-stat-icon"
                                    style={{
                                        background: stat.background,
                                        color: stat.color,
                                    }}
                                >
                                    <Icon size={19} />
                                </div>
                            </div>

                            <div className="ed-stat-value">
                                {stat.value}
                            </div>

                            <div className="ed-stat-description">
                                {stat.description}
                            </div>
                        </div>
                    );
                })}
            </section>

            {}
            <section className="ed-section">
                <div className="ed-section-header">
                    <div>
                        <h2 className="ed-section-title">Quick Actions</h2>
                        <div className="ed-section-description">
                            Shortcuts to your employee services
                        </div>
                    </div>
                </div>

                <div className="ed-actions">
                    {quickActions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <button
                                type="button"
                                key={action.page}
                                className="ed-action"
                                onClick={() => onNavigate?.(action.page)}
                            >
                                <div
                                    className="ed-action-icon"
                                    style={{
                                        background: `${action.color}15`,
                                        color: action.color,
                                    }}
                                >
                                    <Icon size={20} />
                                </div>

                                <div>
                                    <div className="ed-action-title">
                                        {action.title}
                                    </div>

                                    <div className="ed-action-description">
                                        {action.description}
                                    </div>
                                </div>

                                <ChevronRight
                                    size={17}
                                    className="ed-action-arrow"
                                />
                            </button>
                        );
                    })}
                </div>
            </section>

            {}
            <div className="ed-bottom">

                {}
                <section className="ed-section">
                    <div className="ed-section-header">
                        <div>
                            <h2 className="ed-section-title">
                                Recent Leave Requests
                            </h2>

                            <div className="ed-section-description">
                                Your latest leave applications
                            </div>
                        </div>

                        <button
                            type="button"
                            className="ed-view-all"
                            onClick={() => onNavigate?.('leave')}
                        >
                            View all <ArrowRight size={14} />
                        </button>
                    </div>

                    {recentLeaves.length === 0 ? (
                        <div className="ed-empty">
                            <div className="ed-empty-icon">
                                <CalendarDays size={24} />
                            </div>

                            <p className="ed-empty-text">
                                You haven't applied for leave yet.
                            </p>

                            <button
                                type="button"
                                className="ed-apply-button"
                                onClick={() => onNavigate?.('leave')}
                            >
                                Apply for Leave
                                <ArrowRight size={14} />
                            </button>
                        </div>
                    ) : (
                        <div className="ed-leave-list">
                            {recentLeaves.map((leave, index) => {
                                const status = getStatus(leave.status);
                                const StatusIcon = status.icon;

                                return (
                                    <div
                                        className="ed-leave-item"
                                        key={leave.id ?? index}
                                    >
                                        <div>
                                            <div className="ed-leave-name">
                                                {leave.leaveType || 'Leave'}
                                            </div>

                                            <div className="ed-leave-date">
                                                {formatDate(leave.startDate)}
                                                {' – '}
                                                {formatDate(leave.endDate)}
                                            </div>

                                            <div className="ed-leave-days">
                                                {leave.totalDays ?? 0} day(s)
                                            </div>
                                        </div>

                                        <div
                                            className="ed-status"
                                            style={{
                                                color: status.color,
                                                background: `${status.color}18`,
                                            }}
                                        >
                                            <StatusIcon size={13} />
                                            {status.label}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {}
                <section className="ed-section">
                    <div className="ed-section-header">
                        <div>
                            <h2 className="ed-section-title">
                                Employee Information
                            </h2>

                            <div className="ed-section-description">
                                Your account overview
                            </div>
                        </div>
                    </div>

                    <div className="ed-info-profile">
                        <div className="ed-avatar">{initials}</div>

                        <div>
                            <div className="ed-info-name">{displayName}</div>
                            <div className="ed-info-role">
                                {user?.role || 'Employee'}
                            </div>
                        </div>
                    </div>

                    <div className="ed-info-list">
                        <div className="ed-info-item">
                            <div className="ed-info-icon">
                                <Briefcase size={17} />
                            </div>

                            <div>
                                <div className="ed-info-label">
                                    Employee Role
                                </div>

                                <div className="ed-info-value">
                                    {user?.role || 'Employee'}
                                </div>
                            </div>
                        </div>

                        <div className="ed-info-item">
                            <div className="ed-info-icon">
                                <UserRound size={17} />
                            </div>

                            <div>
                                <div className="ed-info-label">
                                    Employee ID
                                </div>

                                <div className="ed-info-value">
                                    {user?.employeeId || user?.id || 'Not available'}
                                </div>
                            </div>
                        </div>

                        <div className="ed-info-item">
                            <div className="ed-info-icon">
                                <Wallet size={17} />
                            </div>

                            <div>
                                <div className="ed-info-label">
                                    Available Leave
                                </div>

                                <div className="ed-info-value">
                                    {leaveBalance.available ?? 0} days
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ed-profile-button"
                        onClick={() => onNavigate?.('profile')}
                    >
                        View Full Profile
                        <ArrowRight size={15} />
                    </button>
                </section>
            </div>
        </div>
    );
};

 export default EmployeeDashboard;

