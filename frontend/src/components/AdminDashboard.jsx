import React, { useMemo, useState } from 'react';

const formatINR = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(value || 0);

const roleName = (employee) =>
    String(employee.accessRoleName ?? employee.role ?? 'EMPLOYEE')
        .replace(/^ROLE_/i, '')
        .replace(/_/g, ' ');

const departmentName = (employee) =>
    employee.departmentName ?? employee.department?.name ?? '-';

export default function AdminDashboard({ employees = [], loading, error }) {
    const [query, setQuery] = useState('');

    const stats = useMemo(() => {
        const departments = new Set(
            employees.map(departmentName).filter((d) => d !== '-')
        );
        const salaries = employees
            .map((e) => Number(e.salary))
            .filter((n) => Number.isFinite(n) && n > 0);
        const ages = employees
            .map((e) => Number(e.age))
            .filter((n) => Number.isFinite(n) && n > 0);

        const average = (list) =>
            list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;

        return {
            total: employees.length,
            departments: departments.size,
            averageSalary: average(salaries),
            averageAge: average(ages),
        };
    }, [employees]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return employees;

        return employees.filter((e) =>
            [e.name, e.email, departmentName(e), roleName(e)]
                .join(' ')
                .toLowerCase()
                .includes(q)
        );
    }, [employees, query]);

    return (
        <div>
            <div className="pd-head">
                <div>
                    <h1>Dashboard</h1>
                    <p>Headcount and employee records at a glance.</p>
                </div>
            </div>

            <div className="pd-stats">
                <div className="pd-stat">
                    <div className="pd-stat-label">Employees</div>
                    <div className="pd-stat-value">{stats.total}</div>
                </div>
                <div className="pd-stat">
                    <div className="pd-stat-label">Departments</div>
                    <div className="pd-stat-value">{stats.departments}</div>
                </div>
                <div className="pd-stat">
                    <div className="pd-stat-label">Average salary</div>
                    <div className="pd-stat-value">
                        {formatINR(stats.averageSalary)}
                    </div>
                </div>
                <div className="pd-stat">
                    <div className="pd-stat-label">Average age</div>
                    <div className="pd-stat-value">
                        {stats.averageAge ? stats.averageAge.toFixed(1) : '-'}
                    </div>
                </div>
            </div>

            <section className="pd-panel">
                <div className="pd-panel-head">
                    <h2>Employee directory</h2>

                    <input
                        className="pd-search"
                        type="search"
                        placeholder="Search by name, email or department"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Search employees"
                    />
                </div>

                {loading ? (
                    <div className="pd-empty">Loading employees...</div>
                ) : error ? (
                    <div className="pd-error">{error}</div>
                ) : visible.length === 0 ? (
                    <div className="pd-empty">
                        {query
                            ? 'No employees match your search.'
                            : 'No employees yet.'}
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Role</th>
                                <th style={{ textAlign: 'right' }}>Salary</th>
                            </tr>
                            </thead>
                            <tbody>
                            {visible.map((e) => (
                                <tr key={e.id}>
                                    <td style={{ fontWeight: 500 }}>{e.name}</td>
                                    <td>{e.email}</td>
                                    <td>{departmentName(e)}</td>
                                    <td>
                                            <span className="pd-badge">
                                                {roleName(e)}
                                            </span>
                                    </td>
                                    <td
                                        style={{
                                            textAlign: 'right',
                                            fontVariantNumeric: 'tabular-nums',
                                        }}
                                    >
                                        {formatINR(Number(e.salary))}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}