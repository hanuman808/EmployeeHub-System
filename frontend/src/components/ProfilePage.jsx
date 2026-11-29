
import React from 'react';
import {
    User,
    Mail,
    Shield,
    Contact,
    Building2,
    Users,
    Wallet,
    Calendar,
    ArrowLeft,
    LogOut,
    Pencil,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const normalizeRole = (value) =>
    String(value || 'EMPLOYEE')
        .replace(/^ROLE_/i, '')
        .trim()
        .toUpperCase();

const ProfilePage = ({
                         user: userProp,
                         onBack,
                         onLogout,
                         onEdit,
                     }) => {
    const { user: authUser, logout } = useAuth();

    const user = userProp ?? authUser;

    const name = user?.name || user?.fullName || 'User';
    const email = user?.email || 'Not available';

    const legacyRole = normalizeRole(user?.role);

    const accessRole = normalizeRole(
        user?.accessRoleName ||
        user?.accessRole?.name ||
        user?.role
    );

    const isAdmin = legacyRole === 'ADMIN';
    const handleLogout = onLogout || logout;

    const initials = name
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    const salary =
        user?.salary != null && Number.isFinite(Number(user.salary))
            ? `₹${Number(user.salary).toLocaleString('en-IN')}`
            : 'Not available';

    const department =
        user?.departmentName ??
        user?.department?.name ??
        (typeof user?.department === 'string'
            ? user.department
            : null) ??
        'Not assigned';

    const details = [
        {
            label: 'Full Name',
            value: name,
            icon: User,
        },
        {
            label: 'Email Address',
            value: email,
            icon: Mail,
        },
        {
            label: 'Employee ID',
            value: user?.employeeId ?? user?.id ?? 'Not available',
            icon: Contact,
        },
        {
            label: 'Department',
            value: department,
            icon: Building2,
        },
        {
            label: 'Age',
            value: user?.age ?? 'Not available',
            icon: Calendar,
        },
        {
            label: 'Gender',
            value: user?.gender || 'Not available',
            icon: Users,
        },
        {
            label: 'Salary',
            value: salary,
            icon: Wallet,
        },
        {
            label: 'Account Role',
            value: accessRole,
            icon: Shield,
        },
    ];

    const handleEdit = () => {
        if (typeof onEdit !== 'function') {
            console.error(
                'ProfilePage: onEdit prop is missing. Check the parent component rendering <ProfilePage />.'
            );
            return;
        }

        onEdit();
    };

    return (
        <>
            <style>{`
                .profile-page {
                    box-sizing: border-box;
                    width: 100%;
                    padding: 24px;
                    background: var(--bg-main, #0B0F19);
                    color: var(--text-primary, #F8FAFC);
                    font-family: var(--font-sans, Arial, sans-serif);
                }

                .profile-page * {
                    box-sizing: border-box;
                }

                .profile-heading {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                    margin-bottom: 30px;
                    flex-wrap: wrap;
                }

                .profile-heading-left {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .profile-heading h1 {
                    font-size: 30px;
                    font-weight: 800;
                    margin: 0;
                    line-height: 1.3;
                }

                .profile-heading p {
                    margin: 6px 0 0;
                    font-size: 15px;
                    color: var(--text-secondary, #94A3B8);
                }

                .profile-actions {
                    display: flex;
                    gap: 10px;
                    align-items: center;
                }

                .profile-action-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    padding: 11px 16px;
                    border-radius: 12px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s ease;
                }

                .profile-edit-button {
                    border: 1px solid rgba(99, 102, 241, 0.4);
                    background: rgba(99, 102, 241, 0.14);
                    color: #818CF8;
                }

                .profile-edit-button:hover {
                    background: #4F46E5;
                    color: white;
                    border-color: #4F46E5;
                    transform: translateY(-1px);
                }

                .profile-back-button {
                    width: 46px;
                    height: 46px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid var(--border-color, #334155);
                    border-radius: 12px;
                    background: var(--bg-card, #111827);
                    color: var(--text-primary, #F8FAFC);
                    cursor: pointer;
                    transition: 0.2s;
                    flex-shrink: 0;
                }

                .profile-back-button:hover {
                    background: var(--primary, #6366F1);
                    color: white;
                }

                .profile-logout-button {
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    background: rgba(239, 68, 68, 0.1);
                    color: #F87171;
                }

                .profile-logout-button:hover {
                    background: #DC2626;
                    color: white;
                    border-color: #DC2626;
                }

                .profile-container {
                    width: 100%;
                    max-width: 1150px;
                    margin: 0 auto;
                }

                .profile-card {
                    overflow: hidden;
                    background: var(--bg-card, #111827);
                    border: 1px solid var(--border-color, rgba(255,255,255,0.08));
                    border-radius: 20px;
                    box-shadow: var(--shadow-md, 0 10px 25px rgba(0,0,0,0.3));
                }

                .profile-banner {
                    position: relative;
                    height: 190px;
                    overflow: hidden;
                    background: linear-gradient(120deg, #2563EB, #4F46E5, #7C3AED);
                }

                .profile-banner-circle1 {
                    position: absolute;
                    width: 300px;
                    height: 300px;
                    right: -70px;
                    top: -140px;
                    border-radius: 50%;
                    background: rgba(255,255,255,0.09);
                }

                .profile-banner-circle2 {
                    position: absolute;
                    width: 220px;
                    height: 220px;
                    right: 180px;
                    bottom: -150px;
                    border-radius: 50%;
                    background: rgba(255,255,255,0.08);
                }

                .profile-content {
                    padding: 0 36px 36px;
                }

                .profile-user-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 24px;
                    margin-top: -65px;
                    position: relative;
                }

                .profile-user-info {
                    display: flex;
                    align-items: flex-end;
                    gap: 24px;
                    min-width: 0;
                }

                .profile-avatar {
                    width: 135px;
                    height: 135px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 5px solid var(--bg-card, #111827);
                    border-radius: 24px;
                    background: linear-gradient(135deg, #DBEAFE, #C7D2FE);
                    color: #3730A3;
                    font-size: 42px;
                    font-weight: 800;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.2);
                }

                .profile-name-area {
                    padding-bottom: 10px;
                    min-width: 0;
                }

                .profile-name {
                    font-size: 28px;
                    font-weight: 800;
                    margin: 0;
                    color: var(--text-primary, #F8FAFC);
                    word-break: break-word;
                }

                .profile-email {
                    margin-top: 8px;
                    font-size: 15px;
                    color: var(--text-secondary, #94A3B8);
                    word-break: break-word;
                }

                .profile-role {
                    display: inline-flex;
                    align-items: center;
                    gap: 9px;
                    padding: 11px 18px;
                    margin-bottom: 12px;
                    border-radius: 999px;
                    background: rgba(99,102,241,0.14);
                    border: 1px solid rgba(99,102,241,0.25);
                    color: #818CF8;
                    font-size: 14px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .profile-divider {
                    border: none;
                    border-top: 1px solid var(--border-color, rgba(255,255,255,0.08));
                    margin: 34px 0;
                }

                .profile-section-title {
                    font-size: 22px;
                    font-weight: 750;
                    margin: 0;
                    color: var(--text-primary, #F8FAFC);
                }

                .profile-section-subtitle {
                    font-size: 14px;
                    margin-top: 7px;
                    color: var(--text-secondary, #94A3B8);
                }

                .profile-details-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 18px;
                    margin-top: 24px;
                }

                .profile-detail-card {
                    display: flex;
                    align-items: center;
                    gap: 17px;
                    min-height: 112px;
                    padding: 20px;
                    border-radius: 15px;
                    border: 1px solid var(--border-color, rgba(255,255,255,0.08));
                    background: var(--bg-input, rgba(30,41,59,0.6));
                    transition: 0.2s ease;
                }

                .profile-detail-card:hover {
                    transform: translateY(-2px);
                    border-color: rgba(99,102,241,0.45);
                    box-shadow: 0 5px 18px rgba(99,102,241,0.08);
                }

                .profile-detail-icon {
                    width: 52px;
                    height: 52px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 14px;
                    background: rgba(99,102,241,0.15);
                    color: #818CF8;
                }

                .profile-detail-text {
                    min-width: 0;
                }

                .profile-detail-label {
                    font-size: 13px;
                    font-weight: 600;
                    color: var(--text-secondary, #94A3B8);
                    margin: 0 0 7px;
                }

                .profile-detail-value {
                    font-size: 16px;
                    font-weight: 700;
                    color: var(--text-primary, #F8FAFC);
                    margin: 0;
                    overflow-wrap: anywhere;
                    line-height: 1.5;
                }

                .profile-footer {
                    margin-top: 22px;
                    text-align: center;
                    color: var(--text-muted, #64748B);
                    font-size: 13px;
                }

                @media (max-width: 768px) {
                    .profile-page {
                        padding: 20px 14px;
                    }

                    .profile-heading h1 {
                        font-size: 24px;
                    }

                    .profile-banner {
                        height: 140px;
                    }

                    .profile-content {
                        padding: 0 20px 24px;
                    }

                    .profile-user-header {
                        margin-top: -50px;
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 16px;
                    }

                    .profile-user-info {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 15px;
                    }

                    .profile-avatar {
                        width: 105px;
                        height: 105px;
                        font-size: 34px;
                        border-radius: 20px;
                    }

                    .profile-name-area {
                        padding-bottom: 0;
                    }

                    .profile-name {
                        font-size: 23px;
                    }

                    .profile-role {
                        margin-bottom: 0;
                    }

                    .profile-details-grid {
                        grid-template-columns: 1fr;
                        gap: 12px;
                    }

                    .profile-detail-card {
                        min-height: 92px;
                        padding: 16px;
                    }

                    .profile-detail-icon {
                        width: 46px;
                        height: 46px;
                    }

                    .profile-section-title {
                        font-size: 20px;
                    }

                    .profile-actions {
                        width: 100%;
                        justify-content: flex-end;
                    }
                }

                @media (max-width: 400px) {
                    .profile-detail-card {
                        gap: 12px;
                        padding: 13px;
                    }

                    .profile-detail-value {
                        font-size: 14px;
                    }

                    .profile-logout-button,
                    .profile-edit-button {
                        padding: 10px 12px;
                    }
                }
            `}</style>

            <div className="profile-page">
                <div className="profile-heading">
                    <div className="profile-heading-left">
                        {!isAdmin && onBack && (
                            <button
                                className="profile-back-button"
                                onClick={onBack}
                                title="Go Back"
                                aria-label="Go back"
                                type="button"
                            >
                                <ArrowLeft size={21} />
                            </button>
                        )}

                        <div>
                            <h1>My Profile</h1>
                            <p>
                                View your personal and account information
                            </p>
                        </div>
                    </div>

                    <div className="profile-actions">
                        <button
                            className="profile-action-button profile-edit-button"
                            onClick={handleEdit}
                            type="button"
                        >
                            <Pencil size={17} />
                            Edit Profile
                        </button>

                        {!isAdmin && (
                            <button
                                className="profile-action-button profile-logout-button"
                                onClick={handleLogout}
                                type="button"
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        )}
                    </div>
                </div>

                <div className="profile-container">
                    <div className="profile-card">
                        <div className="profile-banner">
                            <div className="profile-banner-circle1" />
                            <div className="profile-banner-circle2" />
                        </div>

                        <div className="profile-content">
                            <div className="profile-user-header">
                                <div className="profile-user-info">
                                    <div className="profile-avatar">
                                        {initials}
                                    </div>

                                    <div className="profile-name-area">
                                        <h2 className="profile-name">
                                            {name}
                                        </h2>

                                        <p className="profile-email">
                                            {email}
                                        </p>
                                    </div>
                                </div>

                                <div className="profile-role">
                                    <Shield size={17} />
                                    {accessRole}
                                </div>
                            </div>

                            <hr className="profile-divider" />

                            <div>
                                <h3 className="profile-section-title">
                                    Personal Information
                                </h3>

                                <p className="profile-section-subtitle">
                                    Your registered account details
                                </p>
                            </div>

                            <div className="profile-details-grid">
                                {details.map((detail) => {
                                    const Icon = detail.icon;

                                    return (
                                        <div
                                            className="profile-detail-card"
                                            key={detail.label}
                                        >
                                            <div className="profile-detail-icon">
                                                <Icon size={23} />
                                            </div>

                                            <div className="profile-detail-text">
                                                <p className="profile-detail-label">
                                                    {detail.label}
                                                </p>

                                                <p className="profile-detail-value">
                                                    {detail.value}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <p className="profile-footer">
                        EmployeeHub · Profile Information
                    </p>
                </div>
            </div>
        </>
    );
};

export { ProfilePage };
export default ProfilePage;
