import React, { useCallback, useEffect, useState } from 'react';
import {
    ArrowLeft,
    RefreshCw,
    Search,
    Users,
    ShieldCheck,
    UserCheck,
    UserX,
    UserPlus,
    KeyRound,
    X,
} from 'lucide-react';

import {
    getAllUsers,
    getAllRoles,
    getDepartments,
    createEmployee,
    toPayload,
    assignUserRole,
    updateUserStatus,
    resetUserPassword,
} from '../services/employeeApi';

const EMPTY_NEW_USER = {
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'MALE',
    salary: '',
    departmentId: '',
    roleId: '',
};

export function UserManagement({ onBack, addToast }) {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [savingId, setSavingId] = useState(null);

    // Reset password modal
    const [passwordUser, setPasswordUser] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    // Add user modal
    const [addOpen, setAddOpen] = useState(false);
    const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
    const [addLoading, setAddLoading] = useState(false);
    const [addError, setAddError] = useState('');
    const [addFieldErrors, setAddFieldErrors] = useState({});

    const notify = (message, type = 'success') => {
        if (typeof addToast === 'function') {
            addToast(message, type);
        } else {
            window.alert(message);
        }
    };

    const loadData = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const [usersData, rolesData, deptData] = await Promise.all([
                getAllUsers(search),
                getAllRoles(),
                getDepartments().catch(() => []),
            ]);

            setUsers(Array.isArray(usersData) ? usersData : []);
            setRoles(Array.isArray(rolesData) ? rolesData : []);
            setDepartments(Array.isArray(deptData) ? deptData : []);
        } catch (error) {
            notify(error.message || 'Unable to load user management data.', 'danger');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData();
        }, 250);

        return () => clearTimeout(timer);
    }, [loadData]);

    // ---------------------------------------------------------------
    // Add user
    // ---------------------------------------------------------------

    const openAddModal = () => {
        const employeeRole = roles.find(
            role => String(role.name).toUpperCase() === 'EMPLOYEE'
        );

        setNewUser({ ...EMPTY_NEW_USER, roleId: employeeRole?.id ?? '' });
        setAddError('');
        setAddFieldErrors({});
        setAddOpen(true);
    };

    const closeAddModal = () => {
        if (addLoading) return;
        setAddOpen(false);
    };

    const updateNewUser = (field, value) =>
        setNewUser(previous => ({ ...previous, [field]: value }));

    const handleAddUser = async (event) => {
        event.preventDefault();
        setAddError('');
        setAddFieldErrors({});

        if (newUser.password.length < 8) {
            setAddError('Password must contain at least 8 characters.');
            return;
        }

        try {
            setAddLoading(true);

            const created = await createEmployee(toPayload(newUser));

            // Give the new account the chosen access role
            let roleAssigned = true;
            if (newUser.roleId && created?.id) {
                try {
                    await assignUserRole(created.id, newUser.roleId);
                } catch {
                    roleAssigned = false;
                }
            }

            setAddOpen(false);
            await loadData(true);

            if (roleAssigned) {
                notify(`${newUser.name} has been added.`);
            } else {
                notify(
                    `${newUser.name} was added, but the role could not be assigned. Set it in the table.`,
                    'warning'
                );
            }
        } catch (error) {
            setAddError(error.message || 'Unable to create the user.');
            setAddFieldErrors(error.fieldErrors || {});
        } finally {
            setAddLoading(false);
        }
    };

    // ---------------------------------------------------------------
    // Existing actions
    // ---------------------------------------------------------------

    const handleRoleChange = async (user, roleId) => {
        if (!roleId || Number(roleId) === Number(user.accessRoleId)) {
            return;
        }

        try {
            setSavingId(user.id);

            await assignUserRole(user.id, roleId);

            notify(`Role updated for ${user.name}.`);
            await loadData(true);
        } catch (error) {
            notify(error.message || 'Unable to assign role.', 'danger');
        } finally {
            setSavingId(null);
        }
    };

    const handleStatusChange = async (user) => {
        const nextStatus = !user.active;

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus ? 'activate' : 'deactivate'} ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setSavingId(user.id);

            await updateUserStatus(user.id, nextStatus);

            setUsers(previous =>
                previous.map(item =>
                    item.id === user.id
                        ? { ...item, active: nextStatus }
                        : item
                )
            );

            notify(`${user.name} has been ${nextStatus ? 'activated' : 'deactivated'}.`);
        } catch (error) {
            notify(error.message || 'Unable to update user status.', 'danger');
        } finally {
            setSavingId(null);
        }
    };

    const openPasswordModal = (user) => {
        setPasswordUser(user);
        setNewPassword('');
        setConfirmPassword('');
    };

    const closePasswordModal = () => {
        if (passwordLoading) return;

        setPasswordUser(null);
        setNewPassword('');
        setConfirmPassword('');
    };

    const handlePasswordReset = async (event) => {
        event.preventDefault();

        if (newPassword.length < 8) {
            notify('Password must contain at least 8 characters.', 'warning');
            return;
        }

        if (newPassword !== confirmPassword) {
            notify('Passwords do not match.', 'warning');
            return;
        }

        try {
            setPasswordLoading(true);

            await resetUserPassword(passwordUser.id, newPassword);

            notify(`Password reset successfully for ${passwordUser.name}.`);
            closePasswordModal();
        } catch (error) {
            notify(error.message || 'Unable to reset password.', 'danger');
        } finally {
            setPasswordLoading(false);
        }
    };

    const activeCount = users.filter(user => user.active).length;
    const inactiveCount = users.length - activeCount;

    const getInitials = (name = '') =>
        name.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0))
            .join('')
            .toUpperCase() || 'U';

    const fieldError = (name) =>
        addFieldErrors[name] ? (
            <div style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.3rem' }}>
                {addFieldErrors[name]}
            </div>
        ) : null;

    if (loading) {
        return (
            <div className="app-container">
                <div className="glass-panel empty-state">
                    <div className="spinner" style={{ margin: '0 auto 1rem' }} />
                    <p>Loading user management...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">

            <div className="action-bar">
                <div>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onBack}
                        style={{ marginBottom: '1rem' }}
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </button>

                    <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                        User Management
                    </h2>

                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Manage employee accounts, access roles and passwords.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => loadData(true)}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            size={17}
                            className={refreshing ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openAddModal}
                    >
                        <UserPlus size={17} />
                        Add User
                    </button>
                </div>
            </div>

            <div className="stats-grid">

                <div className="glass-panel stat-card">
                    <div className="stat-icon-wrapper"
                         style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                        <Users size={25} />
                    </div>
                    <div>
                        <div className="stat-label">Total Users</div>
                        <div className="stat-value">{users.length}</div>
                    </div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="stat-icon-wrapper"
                         style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
                        <UserCheck size={25} />
                    </div>
                    <div>
                        <div className="stat-label">Active Users</div>
                        <div className="stat-value">{activeCount}</div>
                    </div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="stat-icon-wrapper"
                         style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
                        <UserX size={25} />
                    </div>
                    <div>
                        <div className="stat-label">Inactive Users</div>
                        <div className="stat-value">{inactiveCount}</div>
                    </div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="stat-icon-wrapper"
                         style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--accent-purple)' }}>
                        <ShieldCheck size={25} />
                    </div>
                    <div>
                        <div className="stat-label">Available Roles</div>
                        <div className="stat-value">{roles.length}</div>
                    </div>
                </div>

            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>

                <div className="action-bar">
                    <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                            System Users
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            Assign access roles and manage account status.
                        </p>
                    </div>

                    <div className="search-box" style={{ maxWidth: '360px' }}>
                        <Search className="search-icon" size={18} />
                        <input
                            type="search"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="custom-table">
                        <thead>
                        <tr>
                            <th>User</th>
                            <th>Department</th>
                            <th>Access Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan="5">
                                    <div className="empty-state">
                                        <Users
                                            size={38}
                                            className="empty-state-icon"
                                        />
                                        <p>No users found.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            users.map(user => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="user-identity">
                                            <div
                                                className="user-avatar"
                                                style={{
                                                    background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
                                                }}
                                            >
                                                {getInitials(user.name)}
                                            </div>

                                            <div>
                                                <div className="user-name">
                                                    {user.name}
                                                </div>
                                                <div style={{
                                                    color: 'var(--text-muted)',
                                                    fontSize: '0.8rem',
                                                }}>
                                                    {user.email}
                                                </div>
                                                <div className="user-id-badge">
                                                    ID: #{user.id}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td>
                                        {user.departmentName || 'Unassigned'}
                                    </td>

                                    <td>
                                        <select
                                            className="select-control"
                                            value={user.accessRoleId ?? ''}
                                            disabled={
                                                savingId === user.id ||
                                                user.accessRoleId == null
                                            }
                                            onChange={event =>
                                                handleRoleChange(user, event.target.value)
                                            }
                                        >
                                            <option value="" disabled>
                                                Select role
                                            </option>

                                            {roles.map(role => (
                                                <option
                                                    key={role.id}
                                                    value={role.id}
                                                >
                                                    {role.name}
                                                    {role.systemRole ? ' (System)' : ''}
                                                </option>
                                            ))}
                                        </select>

                                        {savingId === user.id && (
                                            <span style={{
                                                display: 'block',
                                                fontSize: '0.75rem',
                                                color: 'var(--text-muted)',
                                                marginTop: '0.3rem',
                                            }}>
                                                Updating...
                                            </span>
                                        )}
                                    </td>

                                    <td>
                                        <span
                                            className="gender-badge"
                                            style={{
                                                background: user.active
                                                    ? 'var(--success-bg)'
                                                    : 'var(--danger-bg)',
                                                color: user.active
                                                    ? 'var(--success)'
                                                    : 'var(--danger)',
                                            }}
                                        >
                                            {user.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>

                                    <td>
                                        <div style={{
                                            display: 'flex',
                                            gap: '0.5rem',
                                            flexWrap: 'wrap',
                                        }}>
                                            <button
                                                type="button"
                                                className="btn-icon"
                                                title="Reset password"
                                                onClick={() => openPasswordModal(user)}
                                            >
                                                <KeyRound size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-icon"
                                                title={user.active ? 'Deactivate user' : 'Activate user'}
                                                disabled={savingId === user.id}
                                                onClick={() => handleStatusChange(user)}
                                            >
                                                {user.active
                                                    ? <UserX size={17} />
                                                    : <UserCheck size={17} />
                                                }
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ------------------------ ADD USER MODAL ------------------------ */}
            {addOpen && (
                <div
                    className="modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closeAddModal();
                        }
                    }}
                >
                    <div className="modal-content" style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                        <div className="modal-header">
                            <div>
                                <h3 className="modal-title">Add User</h3>
                                <p style={{
                                    color: 'var(--text-secondary)',
                                    fontSize: '0.8rem',
                                    marginTop: '0.2rem',
                                }}>
                                    Create an account and share the temporary password with them.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn-icon"
                                onClick={closeAddModal}
                                disabled={addLoading}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleAddUser}>
                            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                {addError && (
                                    <div style={{
                                        background: 'var(--danger-bg)',
                                        color: 'var(--danger)',
                                        padding: '0.7rem 0.9rem',
                                        borderRadius: '8px',
                                        fontSize: '0.85rem',
                                        marginBottom: '1rem',
                                    }}>
                                        {addError}
                                    </div>
                                )}

                                <div className="form-group">
                                    <label className="form-label">Full name</label>
                                    <input
                                        className="form-control"
                                        value={newUser.name}
                                        onChange={e => updateNewUser('name', e.target.value)}
                                        placeholder="e.g. Priya Patel"
                                        maxLength={100}
                                        required
                                    />
                                    {fieldError('name')}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={newUser.email}
                                        onChange={e => updateNewUser('email', e.target.value)}
                                        placeholder="name@company.com"
                                        autoComplete="off"
                                        required
                                    />
                                    {fieldError('email')}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Temporary password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={newUser.password}
                                        onChange={e => updateNewUser('password', e.target.value)}
                                        placeholder="At least 8 characters"
                                        minLength={8}
                                        maxLength={100}
                                        autoComplete="new-password"
                                        required
                                    />
                                    {fieldError('password')}
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '1rem',
                                }}>
                                    <div className="form-group">
                                        <label className="form-label">Age</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={newUser.age}
                                            onChange={e => updateNewUser('age', e.target.value)}
                                            min={16}
                                            max={100}
                                            required
                                        />
                                        {fieldError('age')}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Gender</label>
                                        <select
                                            className="select-control"
                                            value={newUser.gender}
                                            onChange={e => updateNewUser('gender', e.target.value)}
                                        >
                                            <option value="MALE">Male</option>
                                            <option value="FEMALE">Female</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                        {fieldError('gender')}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Salary</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={newUser.salary}
                                            onChange={e => updateNewUser('salary', e.target.value)}
                                            min={0}
                                            required
                                        />
                                        {fieldError('salary')}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Department</label>
                                        <select
                                            className="select-control"
                                            value={newUser.departmentId}
                                            onChange={e => updateNewUser('departmentId', e.target.value)}
                                        >
                                            <option value="">Unassigned</option>
                                            {departments.map(d => (
                                                <option key={d.id} value={d.id}>
                                                    {d.name}
                                                </option>
                                            ))}
                                        </select>
                                        {fieldError('departmentId')}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Access role</label>
                                    <select
                                        className="select-control"
                                        value={newUser.roleId}
                                        onChange={e => updateNewUser('roleId', e.target.value)}
                                    >
                                        {roles.map(role => (
                                            <option key={role.id} value={role.id}>
                                                {role.name}
                                                {role.systemRole ? ' (System)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={closeAddModal}
                                    disabled={addLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={addLoading}
                                >
                                    <UserPlus size={16} />
                                    {addLoading ? 'Creating...' : 'Create User'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

            {/* ---------------------- RESET PASSWORD MODAL ---------------------- */}
            {passwordUser && (
                <div
                    className="modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closePasswordModal();
                        }
                    }}
                >
                    <div className="modal-content">

                        <div className="modal-header">
                            <div>
                                <h3 className="modal-title">Reset Password</h3>
                                <p style={{
                                    color: 'var(--text-secondary)',
                                    fontSize: '0.8rem',
                                    marginTop: '0.2rem',
                                }}>
                                    {passwordUser.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn-icon"
                                onClick={closePasswordModal}
                                disabled={passwordLoading}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handlePasswordReset}>
                            <div className="modal-body">

                                <div className="form-group">
                                    <label className="form-label">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={newPassword}
                                        onChange={event => setNewPassword(event.target.value)}
                                        placeholder="Enter new password"
                                        minLength={8}
                                        maxLength={100}
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        Confirm Password
                                    </label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={confirmPassword}
                                        onChange={event => setConfirmPassword(event.target.value)}
                                        placeholder="Confirm new password"
                                        minLength={8}
                                        maxLength={100}
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>

                                <p style={{
                                    color: 'var(--text-muted)',
                                    fontSize: '0.8rem',
                                }}>
                                    Password must contain at least 8 characters.
                                </p>

                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={closePasswordModal}
                                    disabled={passwordLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={passwordLoading}
                                >
                                    <KeyRound size={16} />
                                    {passwordLoading ? 'Resetting...' : 'Reset Password'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default UserManagement;