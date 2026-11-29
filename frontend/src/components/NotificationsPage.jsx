
import React, { useState, useMemo } from 'react';
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    CalendarDays,
    Wallet,
    Clock,
    Info,
    AlertCircle,
} from 'lucide-react';

const NotificationsPage = ({
                               notifications = [],
                               onMarkRead,
                               onMarkAllRead,
                               onDelete,
                           }) => {
    const [localNotifications, setLocalNotifications] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [category, setCategory] = useState('ALL');
    const [processingIds, setProcessingIds] = useState([]);

    const notificationList = Array.isArray(notifications)
        ? notifications
        : [];

    const normalizeRead = (notification) =>
        Boolean(notification?.read ?? notification?.isRead ?? false);

    const allNotifications = useMemo(() => {
        const merged = new Map();

        // Backend notifications are the primary source.
        notificationList.forEach((notification, index) => {
            if (!notification || typeof notification !== 'object') return;

            const key = notification.id ?? `backend-${index}`;

            merged.set(key, {
                ...notification,
                read: normalizeRead(notification),
            });
        });

        // Add local notifications or local updates.
        localNotifications.forEach((notification, index) => {
            if (!notification || typeof notification !== 'object') return;

            const key = notification.id ?? `local-${index}`;
            const existing = merged.get(key);

            merged.set(key, existing
                ? { ...existing, ...notification }
                : notification
            );
        });

        return [...merged.values()].sort((a, b) => {
            const dateA = new Date(
                a.createdAt || a.date || 0
            ).getTime();

            const dateB = new Date(
                b.createdAt || b.date || 0
            ).getTime();

            return (
                (Number.isFinite(dateB) ? dateB : 0) -
                (Number.isFinite(dateA) ? dateA : 0)
            );
        });
    }, [notificationList, localNotifications]);

    const unreadCount = allNotifications.filter(
        (notification) => !normalizeRead(notification)
    ).length;

    const filteredNotifications = useMemo(() => {
        return allNotifications.filter((notification) => {
            const isRead = normalizeRead(notification);

            const filterMatch =
                filter === 'ALL' ||
                (filter === 'UNREAD' && !isRead) ||
                (filter === 'READ' && isRead);

            const notificationCategory = String(
                notification.category ||
                notification.type ||
                'GENERAL'
            ).toUpperCase();

            const categoryMatch =
                category === 'ALL' ||
                notificationCategory === category;

            return filterMatch && categoryMatch;
        });
    }, [allNotifications, filter, category]);

    const getNotificationCategory = (notification) => {
        return String(
            notification?.category ||
            notification?.type ||
            'GENERAL'
        ).toUpperCase();
    };

    const getIcon = (type) => {
        switch (String(type || '').toUpperCase()) {
            case 'LEAVE':
                return CalendarDays;

            case 'PAYROLL':
                return Wallet;

            case 'ATTENDANCE':
                return Clock;

            case 'WARNING':
                return AlertCircle;

            default:
                return Info;
        }
    };

    const getIconColor = (type) => {
        switch (String(type || '').toUpperCase()) {
            case 'LEAVE':
                return {
                    color: '#0891B2',
                    background: 'rgba(8,145,178,0.10)',
                };

            case 'PAYROLL':
                return {
                    color: '#059669',
                    background: 'rgba(5,150,105,0.10)',
                };

            case 'ATTENDANCE':
                return {
                    color: '#4F46E5',
                    background: 'rgba(79,70,229,0.10)',
                };

            case 'WARNING':
                return {
                    color: '#DC2626',
                    background: 'rgba(220,38,38,0.10)',
                };

            default:
                return {
                    color: '#64748B',
                    background: 'rgba(100,116,139,0.10)',
                };
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return String(date);
        }

        return parsedDate.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const setProcessing = (id, processing) => {
        setProcessingIds((previous) => {
            if (processing) {
                return previous.includes(id)
                    ? previous
                    : [...previous, id];
            }

            return previous.filter((item) => item !== id);
        });
    };

    const handleMarkRead = async (notification) => {
        if (!notification || normalizeRead(notification)) return;

        const id = notification.id;

        if (id == null || processingIds.includes(id)) return;

        setProcessing(id, true);

        try {
            if (typeof onMarkRead === 'function') {
                await onMarkRead(id);
            } else {
                setLocalNotifications((previous) => {
                    const exists = previous.some(
                        (item) => item.id === id
                    );

                    if (exists) {
                        return previous.map((item) =>
                            item.id === id
                                ? { ...item, read: true, isRead: true }
                                : item
                        );
                    }

                    return [
                        ...previous,
                        { ...notification, read: true, isRead: true },
                    ];
                });
            }
        } catch (error) {
            console.error(
                'Failed to mark notification as read:',
                error
            );
        } finally {
            setProcessing(id, false);
        }
    };

    const handleMarkAllRead = async () => {
        if (unreadCount === 0) return;

        try {
            if (typeof onMarkAllRead === 'function') {
                await onMarkAllRead();
            } else {
                setLocalNotifications((previous) => {
                    const updates = allNotifications.map((item) => ({
                        ...item,
                        read: true,
                        isRead: true,
                    }));

                    return updates;
                });
            }
        } catch (error) {
            console.error(
                'Failed to mark all notifications as read:',
                error
            );
        }
    };

    const handleDelete = async (notification) => {
        if (!notification) return;

        const id = notification.id;

        if (id == null || processingIds.includes(id)) return;

        setProcessing(id, true);

        try {
            if (typeof onDelete === 'function') {
                await onDelete(id);
            } else {
                setLocalNotifications((previous) => {
                    const alreadyLocal = previous.some(
                        (item) => item.id === id
                    );

                    if (alreadyLocal) {
                        return previous.filter(
                            (item) => item.id !== id
                        );
                    }

                    // Hide backend item locally when no delete callback exists.
                    return [
                        ...previous,
                        { ...notification, _deleted: true },
                    ];
                });
            }
        } catch (error) {
            console.error(
                'Failed to delete notification:',
                error
            );
        } finally {
            setProcessing(id, false);
        }
    };

    const visibleNotifications = filteredNotifications.filter(
        (notification) => !notification._deleted
    );

    const visibleUnreadCount = visibleNotifications.filter(
        (notification) => !normalizeRead(notification)
    ).length;

    return (
        <>
            <style>{`
                .notifications-page {
                    width: 100%;
                    min-height: 100%;
                    padding: 28px;
                    background: var(--bg-main, #F1F5F9);
                    color: var(--text-primary, #0F172A);
                    font-family: var(--font-sans, Arial, sans-serif);
                }

                .notifications-page * {
                    box-sizing: border-box;
                }

                .notifications-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    flex-wrap: wrap;
                    margin-bottom: 28px;
                }

                .notifications-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin: 0;
                }

                .notifications-subtitle {
                    font-size: 14px;
                    color: var(--text-secondary, #64748B);
                    margin: 8px 0 0;
                }

                .notifications-mark-all {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 11px 15px;
                    border: 1px solid rgba(79,70,229,0.25);
                    border-radius: 10px;
                    background: rgba(79,70,229,0.06);
                    color: #4F46E5;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .notifications-mark-all:hover:not(:disabled) {
                    background: rgba(79,70,229,0.12);
                }

                .notifications-mark-all:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .notifications-summary {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 18px;
                    margin-bottom: 24px;
                }

                .notifications-summary-card {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 21px;
                    border: 1px solid var(--border-color, #E2E8F0);
                    background: var(--bg-card, white);
                    border-radius: 16px;
                }

                .notifications-summary-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 14px;
                    background: rgba(79,70,229,0.10);
                    color: #4F46E5;
                }

                .notifications-summary-label {
                    font-size: 13px;
                    color: var(--text-secondary, #64748B);
                    margin: 0 0 6px;
                }

                .notifications-summary-value {
                    font-size: 23px;
                    font-weight: 800;
                    margin: 0;
                }

                .notifications-panel {
                    padding: 24px;
                    border: 1px solid var(--border-color, #E2E8F0);
                    background: var(--bg-card, white);
                    border-radius: 18px;
                }

                .notifications-panel-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                    margin-bottom: 22px;
                }

                .notifications-panel-title {
                    font-size: 19px;
                    font-weight: 800;
                    margin: 0;
                }

                .notifications-filters {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .notifications-filter-button {
                    padding: 9px 13px;
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 9px;
                    background: var(--bg-card, white);
                    color: var(--text-secondary, #64748B);
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .notifications-filter-button.active {
                    background: #4F46E5;
                    color: white;
                    border-color: #4F46E5;
                }

                .notifications-category-select {
                    padding: 9px 12px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    border-radius: 9px;
                    background: var(--bg-card, white);
                    color: var(--text-primary, #0F172A);
                    font-size: 12px;
                }

                .notification-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 15px;
                    padding: 18px;
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 14px;
                    margin-bottom: 12px;
                    transition: 0.2s;
                    background: var(--bg-card, white);
                }

                .notification-item.unread {
                    background: rgba(79,70,229,0.025);
                    border-color: rgba(79,70,229,0.18);
                }

                .notification-item:hover {
                    border-color: #A5B4FC;
                }

                .notification-icon {
                    width: 46px;
                    height: 46px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 13px;
                    flex-shrink: 0;
                }

                .notification-content {
                    flex: 1;
                    min-width: 0;
                }

                .notification-title-row {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    flex-wrap: wrap;
                }

                .notification-title {
                    font-size: 14px;
                    font-weight: 800;
                    margin: 0;
                }

                .notification-unread-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #4F46E5;
                }

                .notification-description {
                    font-size: 13px;
                    line-height: 1.6;
                    color: var(--text-secondary, #64748B);
                    margin: 8px 0;
                    overflow-wrap: anywhere;
                }

                .notification-date {
                    font-size: 11px;
                    color: var(--text-secondary, #94A3B8);
                }

                .notification-actions {
                    display: flex;
                    gap: 7px;
                    flex-shrink: 0;
                }

                .notification-action-button {
                    width: 35px;
                    height: 35px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 9px;
                    background: var(--bg-card, white);
                    color: var(--text-secondary, #64748B);
                    cursor: pointer;
                }

                .notification-action-button:hover:not(:disabled) {
                    color: #4F46E5;
                    border-color: #A5B4FC;
                }

                .notification-action-button.delete:hover:not(:disabled) {
                    color: #DC2626;
                    border-color: #FCA5A5;
                    background: rgba(220,38,38,0.05);
                }

                .notification-action-button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .notifications-empty {
                    padding: 50px 20px;
                    text-align: center;
                    color: var(--text-secondary, #64748B);
                }

                .notifications-empty svg {
                    opacity: 0.4;
                    margin-bottom: 12px;
                }

                @media (max-width: 650px) {
                    .notifications-page {
                        padding: 18px;
                    }

                    .notifications-title {
                        font-size: 23px;
                    }

                    .notifications-summary {
                        grid-template-columns: 1fr;
                    }

                    .notifications-panel {
                        padding: 17px;
                    }

                    .notification-item {
                        padding: 13px;
                        gap: 10px;
                    }

                    .notification-icon {
                        width: 38px;
                        height: 38px;
                    }

                    .notification-actions {
                        flex-direction: column;
                    }

                    .notifications-filters {
                        width: 100%;
                    }

                    .notifications-category-select {
                        flex: 1;
                    }
                }
            `}</style>

            <div className="notifications-page">
                <div className="notifications-header">
                    <div>
                        <h1 className="notifications-title">
                            Notifications
                        </h1>

                        <p className="notifications-subtitle">
                            Stay updated with your employee activities.
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            className="notifications-mark-all"
                            onClick={handleMarkAllRead}
                        >
                            <CheckCheck size={17} />
                            Mark All Read
                        </button>
                    )}
                </div>

                <div className="notifications-summary">
                    <div className="notifications-summary-card">
                        <div className="notifications-summary-icon">
                            <Bell size={23} />
                        </div>

                        <div>
                            <p className="notifications-summary-label">
                                Total Notifications
                            </p>

                            <h3 className="notifications-summary-value">
                                {allNotifications.filter(
                                    (item) => !item._deleted
                                ).length}
                            </h3>
                        </div>
                    </div>

                    <div className="notifications-summary-card">
                        <div
                            className="notifications-summary-icon"
                            style={{
                                color: '#D97706',
                                background: 'rgba(217,119,6,0.10)',
                            }}
                        >
                            <AlertCircle size={23} />
                        </div>

                        <div>
                            <p className="notifications-summary-label">
                                Unread Notifications
                            </p>

                            <h3 className="notifications-summary-value">
                                {unreadCount}
                            </h3>
                        </div>
                    </div>
                </div>

                <section className="notifications-panel">
                    <div className="notifications-panel-header">
                        <h2 className="notifications-panel-title">
                            Notification Center
                        </h2>

                        <div className="notifications-filters">
                            {['ALL', 'UNREAD', 'READ'].map((item) => (
                                <button
                                    type="button"
                                    key={item}
                                    className={`notifications-filter-button ${
                                        filter === item ? 'active' : ''
                                    }`}
                                    onClick={() => setFilter(item)}
                                >
                                    {item === 'ALL'
                                        ? 'All'
                                        : item === 'UNREAD'
                                            ? 'Unread'
                                            : 'Read'}
                                </button>
                            ))}

                            <select
                                className="notifications-category-select"
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value)
                                }
                            >
                                <option value="ALL">All Categories</option>
                                <option value="LEAVE">Leave</option>
                                <option value="PAYROLL">Payroll</option>
                                <option value="ATTENDANCE">Attendance</option>
                                <option value="WARNING">Warning</option>
                                <option value="GENERAL">General</option>
                            </select>
                        </div>
                    </div>

                    {visibleNotifications.length > 0 ? (
                        visibleNotifications.map((notification, index) => {
                            const id = notification.id ?? index;
                            const isRead = normalizeRead(notification);
                            const type = getNotificationCategory(notification);
                            const Icon = getIcon(type);
                            const iconStyle = getIconColor(type);
                            const isProcessing = processingIds.includes(
                                notification.id
                            );

                            return (
                                <div
                                    className={`notification-item ${
                                        !isRead ? 'unread' : ''
                                    }`}
                                    key={id}
                                >
                                    <div
                                        className="notification-icon"
                                        style={iconStyle}
                                    >
                                        <Icon size={21} />
                                    </div>

                                    <div className="notification-content">
                                        <div className="notification-title-row">
                                            <h3 className="notification-title">
                                                {notification.title ||
                                                    'Notification'}
                                            </h3>

                                            {!isRead && (
                                                <span className="notification-unread-dot" />
                                            )}
                                        </div>

                                        <p className="notification-description">
                                            {notification.message ||
                                                notification.description ||
                                                'No additional details available.'}
                                        </p>

                                        <span className="notification-date">
                                            {formatDate(
                                                notification.createdAt ||
                                                notification.date
                                            )}
                                        </span>
                                    </div>

                                    <div className="notification-actions">
                                        {!isRead && (
                                            <button
                                                type="button"
                                                className="notification-action-button"
                                                title="Mark as read"
                                                aria-label="Mark notification as read"
                                                onClick={() =>
                                                    handleMarkRead(notification)
                                                }
                                                disabled={isProcessing}
                                            >
                                                <Check size={17} />
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            className="notification-action-button delete"
                                            title="Delete notification"
                                            aria-label="Delete notification"
                                            onClick={() =>
                                                handleDelete(notification)
                                            }
                                            disabled={isProcessing}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="notifications-empty">
                            <Bell size={40} />
                            <p>No notifications found.</p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
};

export default NotificationsPage;
