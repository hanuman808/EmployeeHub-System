const BASE = (
    import.meta.env.VITE_API_BASE || 'http://localhost:8080'
).replace(/\/+$/, '');

const REQUEST_TIMEOUT_MS = 30000;
const HEALTH_TIMEOUT_MS = 8000;
const TOKEN_KEY = 'employeehub-token';

// ---- token storage -------------------------------------------------------

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export function setToken(token) {
    try {
        localStorage.setItem(TOKEN_KEY, token);
    } catch {
        // Storage unavailable
    }
}

export function clearToken() {
    try {
        localStorage.removeItem(TOKEN_KEY);
    } catch {
        // Ignore
    }
}

// ---- unauthorized handler ------------------------------------------------

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

// ---- errors --------------------------------------------------------------

export class ApiError extends Error {
    constructor(message, { status = 0, fieldErrors = {} } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

function toApiError(status, data) {
    // Prefer the human-readable "message" (Spring ResponseStatusException),
    // then fall back to "error".
    const msg = data && (data.message || data.error);

    if (typeof msg === 'string' && msg.trim()) {
        return new ApiError(msg, { status });
    }

    if (data && typeof data === 'object') {
        const fieldErrors = {};

        Object.entries(data).forEach(([key, value]) => {
            if (typeof value === 'string') {
                fieldErrors[key] = value;
            }
        });

        if (Object.keys(fieldErrors).length) {
            return new ApiError(
                'Please fix the highlighted fields.',
                { status, fieldErrors }
            );
        }
    }

    return new ApiError(
        `Request failed (${status}). Please try again.`,
        { status }
    );
}

// ---- HTTP ----------------------------------------------------------------

async function request(
    path,
    options = {},
    timeoutMs = REQUEST_TIMEOUT_MS
) {
    const { skipAuth = false, ...fetchOptions } = options;

    const controller = new AbortController();

    const timer = setTimeout(
        () => controller.abort(),
        timeoutMs
    );

    const headers = {
        Accept: 'application/json',
        ...(fetchOptions.body instanceof FormData
            ? {}
            : { 'Content-Type': 'application/json' }),
        ...(fetchOptions.headers || {}),
    };

    const token = skipAuth ? null : getToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    try {
        const res = await fetch(`${BASE}${path}`, {
            ...fetchOptions,
            headers,
            signal: controller.signal,
        });

        if (res.status === 204) {
            return null;
        }

        const responseText = await res.text();

        let data = null;

        try {
            data = responseText
                ? JSON.parse(responseText)
                : null;
        } catch {
            data = null;
        }

        if (!res.ok) {
            if (
                res.status === 401 &&
                token &&
                unauthorizedHandler
            ) {
                unauthorizedHandler();
            }

            throw toApiError(res.status, data);
        }

        return data;

    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        if (err.name === 'AbortError') {
            throw new ApiError(
                'The server took too long to respond. Please try again.'
            );
        }

        throw new ApiError(
            'Cannot reach the server. Check your connection and try again.'
        );

    } finally {
        clearTimeout(timer);
    }
}

// ---- auth ----------------------------------------------------------------

export const login = (email, password) =>
    request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            email: String(email).trim(),
            password,
        }),
        skipAuth: true,
    });

export const getMe = () =>
    request('/api/auth/me');

// ---- employees ------------------------------------------------------------

export function toPayload(form) {
    const payload = {
        name: String(form.name || '').trim(),
        email: String(form.email || '').trim(),
        salary: Number(form.salary),
        age: Number(form.age),
        gender: form.gender,
        role: form.role || 'EMPLOYEE',
    };

    if (form.password && form.password.trim()) {
        payload.password = form.password;
    }

    if ('departmentId' in form) {
        payload.departmentId =
            form.departmentId === '' || form.departmentId == null
                ? null
                : Number(form.departmentId);
    }

    return payload;
}

export const getEmployees = () =>
    request('/api/employees');

export const getEmployee = (id) =>
    request(`/api/employees/${id}`);

export const createEmployee = (payload) =>
    request('/api/employees', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const updateEmployee = (id, payload) =>
    request(`/api/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

export const updateMyProfile = (payload) =>
    request('/api/employees/me', {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

export const deleteEmployee = (id) =>
    request(`/api/employees/${id}`, {
        method: 'DELETE',
    });

// ---- departments ----------------------------------------------------------

export const getDepartments = () =>
    request('/api/departments');

export const getDepartment = (id) =>
    request(`/api/departments/${id}`);

export const createDepartment = (payload) =>
    request('/api/departments', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const updateDepartment = (id, payload) =>
    request(`/api/departments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

export const deleteDepartment = (id) =>
    request(`/api/departments/${id}`, {
        method: 'DELETE',
    });

// ---- health ----------------------------------------------------------------

export async function checkHealth() {
    try {
        const data = await request(
            '/actuator/health',
            { skipAuth: true },
            HEALTH_TIMEOUT_MS
        );

        return data?.status === 'UP';
    } catch {
        return false;
    }
}

// ---- attendance ------------------------------------------------------------

export const checkIn = () =>
    request('/api/attendance/check-in', {
        method: 'POST',
    });

export const checkOut = () =>
    request('/api/attendance/check-out', {
        method: 'POST',
    });

export const getMyAttendance = () =>
    request('/api/attendance/my');

export const getAllAttendance = () =>
    request('/api/attendance/admin');

export const getAttendanceByDate = (date) =>
    request(
        `/api/attendance/admin/date?date=${encodeURIComponent(date)}`
    );

export const getAttendanceByEmployee = (employeeId, date) => {
    const query = date
        ? `?date=${encodeURIComponent(date)}`
        : '';

    return request(
        `/api/attendance/admin/employee/${employeeId}${query}`
    );
};

// ---- leave management ------------------------------------------------------

export const applyLeave = (payload) =>
    request('/api/leaves', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const getMyLeaves = () =>
    request('/api/leaves/my');

export const getMyLeaveBalance = () =>
    request('/api/leaves/balance');

export const cancelLeave = (leaveId) =>
    request(`/api/leaves/${leaveId}/cancel`, {
        method: 'PATCH',
    });

export const getAllLeaveRequests = () =>
    request('/api/leaves/admin/all');

export const reviewLeave = (
    leaveId,
    decision,
    reviewComment = ''
) =>
    request(
        `/api/leaves/admin/${leaveId}/review?decision=${encodeURIComponent(decision)}`,
        {
            method: 'PATCH',
            body: JSON.stringify({ reviewComment }),
        }
    );

// ---- user management (admin) ----------------------------------------------

export const getAllUsers = (search = '') => {
    const query = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : '';

    return request(`/api/admin/users${query}`);
};

export const assignUserRole = (employeeId, roleId) =>
    request(`/api/admin/users/${employeeId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({
            roleId: Number(roleId),
        }),
    });

export const updateUserStatus = (employeeId, active) =>
    request(`/api/admin/users/${employeeId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
            active: Boolean(active),
        }),
    });

export const resetUserPassword = (employeeId, newPassword) =>
    request(`/api/admin/users/${employeeId}/reset-password`, {
        method: 'PATCH',
        body: JSON.stringify({
            newPassword,
        }),
    });

// ---- roles & permissions (admin) -------------------------------------------

export const getAllRoles = () =>
    request('/api/roles');

export const getPermissions = () =>
    request('/api/roles/permissions');

export const createRole = (payload) =>
    request('/api/roles', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const updateRole = (id, payload) =>
    request(`/api/roles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

export const deleteRole = (id) =>
    request(`/api/roles/${id}`, {
        method: 'DELETE',
    });

// ---- recruitment ------------------------------------------------------------

export const getJobs = () =>
    request('/api/recruitment/jobs');

export const createJob = (payload) =>
    request('/api/recruitment/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const updateJob = (id, payload) =>
    request(`/api/recruitment/jobs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

export const setJobStatus = (id, status) =>
    request(`/api/recruitment/jobs/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });

export const deleteJob = (id) =>
    request(`/api/recruitment/jobs/${id}`, {
        method: 'DELETE',
    });

export const getCandidates = () =>
    request('/api/recruitment/candidates');

export const addCandidate = (payload) =>
    request('/api/recruitment/candidates', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const moveCandidate = (id, stage) =>
    request(`/api/recruitment/candidates/${id}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
    });

export const deleteCandidate = (id) =>
    request(`/api/recruitment/candidates/${id}`, {
        method: 'DELETE',
    });