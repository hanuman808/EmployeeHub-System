
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

import { LoginPage } from './LoginPage';
import ProfilePage from './ProfilePage';
import EditProfilePage from './EditProfilePage';
import EmployeeDashboard from './EmployeeDashboard';
import Attendance from './Attendance';
import LeavePage from './LeavePage';

import { ArrowLeft } from 'lucide-react';

import {
    getMyLeaves,
    getMyLeaveBalance,
    applyLeave,
    cancelLeave,
    updateMyProfile,
} from '../services/employeeApi.jsx';
import PayslipsPage from './PayslipsPage';
export const AuthGate = ({ children }) => {
    const {
        user,
        initializing,
        logout,
        refreshUser,
    } = useAuth();

    const [employeePage, setEmployeePage] = useState('dashboard');

    // Leave management state
    const [leaveRequests, setLeaveRequests] = useState([]);

    const [leaveBalance, setLeaveBalance] = useState({
        total: 12,
        used: 0,
        pending: 0,
        available: 12,
    });

    const [leaveLoading, setLeaveLoading] = useState(false);
    const [leaveError, setLeaveError] = useState('');

    // Normalize backend leave status
    const normalizeLeave = (leave) => ({
        ...leave,
        status:
            String(leave.status || '').toUpperCase() === 'APPROVED'
                ? 'Approved'
                : String(leave.status || '').toUpperCase() === 'REJECTED'
                    ? 'Rejected'
                    : String(leave.status || '').toUpperCase() === 'CANCELLED'
                        ? 'Cancelled'
                        : 'Pending',
    });

    // Fetch employee leave data
    const refreshLeaveData = useCallback(async () => {
        if (!user || user.role === 'ADMIN') {
            return;
        }

        setLeaveLoading(true);
        setLeaveError('');

        try {
            const [requests, balance] = await Promise.all([
                getMyLeaves(),
                getMyLeaveBalance(),
            ]);

            setLeaveRequests(
                Array.isArray(requests)
                    ? requests.map(normalizeLeave)
                    : []
            );

            setLeaveBalance({
                total: Number(balance?.total ?? 12),
                used: Number(balance?.used ?? 0),
                pending: Number(balance?.pending ?? 0),
                available: Number(balance?.available ?? 12),
            });

        } catch (error) {
            console.error('Failed to load leave data:', error);

            setLeaveError(
                error?.message || 'Failed to load leave data.'
            );
        } finally {
            setLeaveLoading(false);
        }
    }, [user]);

    // Load leave data after employee login
    useEffect(() => {
        if (user && user.role !== 'ADMIN') {
            refreshLeaveData();
        } else {
            setLeaveRequests([]);

            setLeaveBalance({
                total: 12,
                used: 0,
                pending: 0,
                available: 12,
            });
        }
    }, [user, refreshLeaveData]);

    // Apply leave through backend API
    const handleApplyLeave = async (leaveData) => {
        setLeaveError('');

        try {
            await applyLeave({
                leaveType: leaveData.leaveType,
                startDate: leaveData.startDate,
                endDate: leaveData.endDate,
                reason: leaveData.reason,
            });

            await refreshLeaveData();

        } catch (error) {
            setLeaveError(
                error?.message || 'Failed to apply for leave.'
            );

            throw error;
        }
    };

    // Cancel leave through backend API
    const handleCancelLeave = async (leaveId) => {
        setLeaveError('');

        try {
            await cancelLeave(leaveId);
            await refreshLeaveData();

        } catch (error) {
            setLeaveError(
                error?.message || 'Failed to cancel leave.'
            );

            throw error;
        }
    };

    // Navigate employee pages
    const navigateEmployee = (page) => {
        setEmployeePage(page);
        setLeaveError('');
    };

    // Back to employee dashboard
    const backToDashboard = () => {
        setEmployeePage('dashboard');
        setLeaveError('');
    };

    // Open profile editing page
    const handleEditProfile = () => {
        setLeaveError('');
        setEmployeePage('edit-profile');
    };

    // Cancel profile editing
    const handleCancelProfileEdit = () => {
        setLeaveError('');
        setEmployeePage('profile');
    };

    // Save employee profile
    const handleSaveMyProfile = async (formData) => {
        setLeaveError('');

        try {
            await updateMyProfile({
                name: String(formData.name || '').trim(),
                age: Number(formData.age),
                gender: formData.gender,
            });

            if (typeof refreshUser === 'function') {
                await refreshUser();
            }

            setEmployeePage('profile');

        } catch (error) {
            console.error('Failed to update profile:', error);

            setLeaveError(
                error?.message || 'Failed to update your profile.'
            );

            throw error;
        }
    };

    // Initial loading screen
    if (initializing) {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
                role="status"
            >
                <div
                    className="spinner"
                    style={{
                        width: '32px',
                        height: '32px',
                    }}
                />
            </div>
        );
    }

    // Login page
    if (!user) {
        return <LoginPage />;
    }

    // Admin UI remains unchanged
    if (user.role === 'ADMIN') {
        return children;
    }

    // Theme-aware Back button
    const BackButton = () => (
        <button
            type="button"
            onClick={backToDashboard}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: '20px 24px',
                padding: '10px 16px',
                border: '1px solid var(--border, #e2e8f0)',
                borderRadius: '10px',
                background: 'var(--bg-card, #ffffff)',
                color: 'var(--text-primary, #334155)',
                cursor: 'pointer',
                fontWeight: 600,
                fontFamily: 'inherit',
            }}
        >
            <ArrowLeft size={18} />
            Back to Dashboard
        </button>
    );

    // Dashboard
    if (employeePage === 'dashboard') {
        return (
            <EmployeeDashboard
                user={user}
                leaveBalance={leaveBalance}
                recentActivity={leaveRequests}
                onNavigate={navigateEmployee}
                onLogout={logout}
            />
        );
    }

    // Attendance
    if (employeePage === 'attendance') {
        return (
            <div style={{ width: '100%' }}>
                <BackButton />
                <Attendance />
            </div>
        );
    }

    // Leave Management
    if (employeePage === 'leave') {
        return (
            <div style={{ width: '100%' }}>
                <BackButton />

                {leaveError && (
                    <div
                        style={{
                            margin: '0 24px 16px',
                            padding: '12px 16px',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                            borderRadius: '8px',
                        }}
                    >
                        {leaveError}
                    </div>
                )}

                <LeavePage
                    leaveRequests={leaveRequests}
                    leaveBalance={leaveBalance}
                    onApplyLeave={handleApplyLeave}
                    onCancelLeave={handleCancelLeave}
                    loading={leaveLoading}
                />
            </div>
        );
    }

    // Employee Profile
    if (employeePage === 'profile') {
        return (
            <div style={{ width: '100%' }}>
                <BackButton />

                <ProfilePage
                    user={user}
                    onEdit={handleEditProfile}
                    onBack={backToDashboard}
                    onLogout={logout}
                />
            </div>
        );
    }

    // Edit Employee Profile
    if (employeePage === 'edit-profile') {
        return (
            <div style={{ width: '100%' }}>
                <BackButton />

                {leaveError && (
                    <div
                        style={{
                            margin: '0 24px 16px',
                            padding: '12px 16px',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                            borderRadius: '8px',
                        }}
                    >
                        {leaveError}
                    </div>
                )}

                <EditProfilePage
                    user={user}
                    onSave={handleSaveMyProfile}
                    onCancel={handleCancelProfileEdit}
                />
            </div>
        );
    }

    // Payslips placeholder
    // Payslips
    if (employeePage === 'payslips') {
        return (
            <div style={{ width: '100%' }}>
                <BackButton />
                <PayslipsPage user={user} />
            </div>
        );
    }

    // Default dashboard
    return (
        <EmployeeDashboard
            user={user}
            leaveBalance={leaveBalance}
            recentActivity={leaveRequests}
            onNavigate={navigateEmployee}
            onLogout={logout}
        />
    );
};

export default AuthGate;
