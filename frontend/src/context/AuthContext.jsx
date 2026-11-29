
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    clearToken,
    getMe,
    getToken,
    login as loginRequest,
    setToken,
    setUnauthorizedHandler,
} from '../services/employeeApi.jsx';

const AuthContext = createContext(null);

// ---------------------------------------------------------
// Extract user object from different API response formats
// ---------------------------------------------------------

function extractRawUser(response) {
    if (!response || typeof response !== 'object') {
        return null;
    }

    const candidates = [
        response.user,
        response.data?.user,
        response.userDetails,
        response.employee,
        response.data?.employee,
        response.data,
        response,
    ];

    for (const candidate of candidates) {
        if (
            candidate &&
            typeof candidate === 'object' &&
            (
                candidate.id != null ||
                candidate.userId != null ||
                candidate.employeeId != null ||
                candidate.email ||
                candidate.username
            )
        ) {
            return candidate;
        }
    }

    return null;
}

// ---------------------------------------------------------
// Normalize role names
// ROLE_ADMIN -> ADMIN
// ---------------------------------------------------------

function normalizeRole(role) {
    if (role && typeof role === 'object') {
        role =
            role.name ??
            role.authority ??
            role.roleName ??
            role.code ??
            '';
    }

    return String(role || '')
        .replace(/^ROLE_/i, '')
        .trim()
        .toUpperCase();
}

// ---------------------------------------------------------
// Normalize permission values
// ---------------------------------------------------------

function normalizePermission(permission) {
    if (typeof permission === 'string') {
        return permission.trim();
    }

    if (permission && typeof permission === 'object') {
        return (
            permission.code ??
            permission.name ??
            permission.authority ??
            ''
        ).toString().trim();
    }

    return '';
}

// ---------------------------------------------------------
// Convert backend user into consistent frontend structure
// ---------------------------------------------------------

function extractUser(response) {
    const rawUser = extractRawUser(response);

    if (!rawUser) {
        return null;
    }

    const accessRole =
        rawUser.accessRole ??
        rawUser.customRole ??
        rawUser.assignedRole ??
        null;

    const roleCandidates = [
        rawUser.accessRoleName,
        accessRole?.name,
        rawUser.customRoleName,
        rawUser.roleName,
        rawUser.role,
        ...(Array.isArray(rawUser.roles) ? rawUser.roles : []),
        ...(Array.isArray(rawUser.authorities)
            ? rawUser.authorities
            : []),
    ];

    const normalizedRoles = roleCandidates
        .map(normalizeRole)
        .filter(Boolean);

    const accessRoleName =
        normalizeRole(
            rawUser.accessRoleName ??
            accessRole?.name ??
            rawUser.customRoleName ??
            rawUser.roleName
        ) || '';

    // Prefer the assigned access role when available.
    // This prevents an EMPLOYEE legacy role from hiding ADMIN access.
    const role =
        accessRoleName ||
        normalizedRoles[0] ||
        'EMPLOYEE';

    const rawPermissions =
        rawUser.permissions ??
        accessRole?.permissions ??
        [];

    const permissions = Array.isArray(rawPermissions)
        ? rawPermissions
            .map(normalizePermission)
            .filter(Boolean)
        : [];

    const departmentName =
        rawUser.departmentName ??
        rawUser.department?.name ??
        (
            typeof rawUser.department === 'string'
                ? rawUser.department
                : null
        ) ??
        null;

    const name =
        rawUser.name ??
        rawUser.fullName ??
        rawUser.firstName ??
        rawUser.username ??
        rawUser.email ??
        'User';

    return {
        ...rawUser,

        id:
            rawUser.id ??
            rawUser.userId ??
            rawUser.employeeId ??
            null,

        employeeId:
            rawUser.employeeId ??
            rawUser.id ??
            rawUser.userId ??
            null,

        name,

        fullName:
            rawUser.fullName ??
            rawUser.name ??
            rawUser.firstName ??
            rawUser.username ??
            'User',

        username:
            rawUser.username ??
            rawUser.name ??
            rawUser.email ??
            null,

        email:
            rawUser.email ??
            rawUser.emailAddress ??
            rawUser.username ??
            'Not available',

        phone:
            rawUser.phone ??
            rawUser.phoneNumber ??
            rawUser.mobile ??
            rawUser.contactNumber ??
            'Not available',

        departmentName,
        department: departmentName,

        designation:
            rawUser.designation ??
            rawUser.jobTitle ??
            rawUser.position ??
            null,

        joiningDate:
            rawUser.joiningDate ??
            rawUser.joinDate ??
            rawUser.createdAt ??
            null,

        // Keep both role fields consistent for frontend checks.
        role,
        accessRoleName: accessRoleName || role,

        roles: normalizedRoles,

        accessRoleId:
            rawUser.accessRoleId ??
            accessRole?.id ??
            null,

        permissions,
    };
}

// ---------------------------------------------------------
// Extract JWT from supported login response structures
// ---------------------------------------------------------

function extractToken(response) {
    return (
        response?.token ??
        response?.accessToken ??
        response?.jwt ??
        response?.data?.token ??
        response?.data?.accessToken ??
        response?.data?.jwt ??
        response?.data?.data?.token ??
        null
    );
}

// ---------------------------------------------------------
// Check whether an error is an unauthorized response
// ---------------------------------------------------------

function isUnauthorizedError(error) {
    const status =
        error?.status ??
        error?.statusCode ??
        error?.response?.status ??
        error?.data?.status;

    return Number(status) === 401;
}

// ---------------------------------------------------------
// Auth Provider
// ---------------------------------------------------------

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const [initializing, setInitializing] = useState(
        () => Boolean(getToken())
    );

    const [notice, setNotice] = useState('');

    // -----------------------------------------------------
    // Logout
    // -----------------------------------------------------

    const logout = useCallback((message = '') => {
        clearToken();
        setUser(null);

        setNotice(
            typeof message === 'string'
                ? message
                : ''
        );
    }, []);

    // -----------------------------------------------------
    // Automatically logout on HTTP 401
    // -----------------------------------------------------

    useEffect(() => {
        setUnauthorizedHandler(() => {
            logout(
                'Your session has expired. Please sign in again.'
            );
        });

        return () => {
            setUnauthorizedHandler(null);
        };
    }, [logout]);

    // -----------------------------------------------------
    // Restore session after page refresh
    // -----------------------------------------------------

    useEffect(() => {
        const token = getToken();

        if (!token) {
            setInitializing(false);
            return undefined;
        }

        let cancelled = false;

        const restoreSession = async () => {
            try {
                const response = await getMe();
                const currentUser = extractUser(response);

                if (!currentUser) {
                    throw new Error(
                        'Unable to retrieve authenticated user details.'
                    );
                }

                if (!cancelled) {
                    setUser(currentUser);
                    setNotice('');
                }
            } catch (error) {
                console.error(
                    'Session restoration failed:',
                    error
                );

                if (!cancelled) {
                    // Clear the token only when the backend
                    // explicitly says the session is unauthorized.
                    // Do not destroy a valid session just because
                    // the backend is temporarily unavailable.
                    if (isUnauthorizedError(error)) {
                        clearToken();
                        setUser(null);

                        setNotice(
                            'Your session has expired. Please sign in again.'
                        );
                    } else {
                        setNotice(
                            'Cannot connect to the backend. Your session is preserved.'
                        );
                    }
                }
            } finally {
                if (!cancelled) {
                    setInitializing(false);
                }
            }
        };

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);

    // -----------------------------------------------------
    // Login
    // -----------------------------------------------------

    const login = useCallback(async (email, password) => {
        const response = await loginRequest(
            email,
            password
        );

        const token = extractToken(response);

        if (!token) {
            throw new Error(
                'The backend did not return an authentication token.'
            );
        }

        setToken(token);

        let loggedInUser = null;

        try {
            const meResponse = await getMe();
            loggedInUser = extractUser(meResponse);
        } catch (error) {
            console.warn(
                'Could not retrieve user details from /me:',
                error
            );

            // Use login response if it contains user details.
            loggedInUser = extractUser(response);
        }

        if (!loggedInUser) {
            clearToken();

            throw new Error(
                'Login succeeded, but user details could not be retrieved.'
            );
        }

        setUser(loggedInUser);
        setNotice('');

        return loggedInUser;
    }, []);

    // -----------------------------------------------------
    // Refresh authenticated user details
    // -----------------------------------------------------

    const refreshUser = useCallback(async () => {
        const response = await getMe();
        const updatedUser = extractUser(response);

        if (!updatedUser) {
            throw new Error(
                'Unable to refresh user profile details.'
            );
        }

        setUser(updatedUser);

        return updatedUser;
    }, []);

    // -----------------------------------------------------
    // Check whether user is ADMIN
    // -----------------------------------------------------

    const isAdmin = useMemo(() => {
        if (!user) {
            return false;
        }

        return (
            normalizeRole(user.role) === 'ADMIN' ||
            normalizeRole(user.accessRoleName) === 'ADMIN' ||
            user.roles?.some(
                (role) => normalizeRole(role) === 'ADMIN'
            ) === true
        );
    }, [user]);

    // -----------------------------------------------------
    // Check one permission
    // -----------------------------------------------------

    const hasPermission = useCallback(
        (permission) => {
            if (!user || !permission) {
                return false;
            }

            if (isAdmin) {
                return true;
            }

            return (
                user.permissions?.includes(permission) ?? false
            );
        },
        [user, isAdmin]
    );

    // -----------------------------------------------------
    // Check multiple permissions
    // -----------------------------------------------------

    const hasAnyPermission = useCallback(
        (permissions = []) => {
            if (!user || !Array.isArray(permissions)) {
                return false;
            }

            if (isAdmin) {
                return true;
            }

            return permissions.some((permission) =>
                user.permissions?.includes(permission)
            );
        },
        [user, isAdmin]
    );

    // -----------------------------------------------------
    // Context value
    // -----------------------------------------------------

    const value = useMemo(
        () => ({
            user,
            initializing,
            notice,
            isAdmin,
            login,
            logout,
            refreshUser,
            hasPermission,
            hasAnyPermission,
        }),
        [
            user,
            initializing,
            notice,
            isAdmin,
            login,
            logout,
            refreshUser,
            hasPermission,
            hasAnyPermission,
        ]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// ---------------------------------------------------------
// useAuth Hook
// ---------------------------------------------------------

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside <AuthProvider>'
        );
    }

    return context;
}
