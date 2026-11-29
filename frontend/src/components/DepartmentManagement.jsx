import { useEffect, useMemo, useState } from 'react';
import {
    Building2,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Users,
    ArrowLeft,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';

import {
    getDepartments,
    getEmployees,
    createDepartment,
    updateDepartment,
    deleteDepartment,
} from '../services/employeeApi.jsx';

const EMPTY_FORM = { name: '', description: '' };

// Works whether the employee payload carries an id, a nested object or a name
const belongsTo = (employee, department) =>
    employee.departmentId === department.id ||
    employee.department?.id === department.id ||
    employee.department === department.name ||
    employee.departmentName === department.name;

export default function DepartmentManagement({ onBack }) {
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [pageError, setPageError] = useState('');
    const [notice, setNotice] = useState('');

    // Modal state: null = closed, 'new' = creating, number = editing that id
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const load = async () => {
        const [d, e] = await Promise.all([
            getDepartments(),
            getEmployees().catch(() => []), // counts are optional
        ]);
        setDepartments(Array.isArray(d) ? d : d?.content ?? []);
        setEmployees(Array.isArray(e) ? e : e?.content ?? []);
    };

    useEffect(() => {
        load()
            .catch((err) => setPageError(err.message))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!notice) return undefined;
        const t = setTimeout(() => setNotice(''), 3000);
        return () => clearTimeout(t);
    }, [notice]);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return departments
            .map((d) => ({
                ...d,
                count: employees.filter((emp) => belongsTo(emp, d)).length,
            }))
            .filter(
                (d) =>
                    !q ||
                    `${d.name} ${d.description || ''}`.toLowerCase().includes(q)
            );
    }, [departments, employees, query]);

    const openNew = () => {
        setForm(EMPTY_FORM);
        setFormError('');
        setFieldErrors({});
        setModal('new');
    };

    const openEdit = (d) => {
        setForm({ name: d.name || '', description: d.description || '' });
        setFormError('');
        setFieldErrors({});
        setModal(d.id);
    };

    const closeModal = () => {
        if (!saving) setModal(null);
    };

    const save = async () => {
        setSaving(true);
        setFormError('');
        setFieldErrors({});
        try {
            const payload = {
                name: form.name.trim(),
                description: form.description.trim(),
            };
            const creating = modal === 'new';

            if (creating) await createDepartment(payload);
            else await updateDepartment(modal, payload);

            await load();
            setModal(null);
            setNotice(creating ? 'Department created.' : 'Department updated.');
        } catch (err) {
            setFormError(err.message);
            setFieldErrors(err.fieldErrors || {});
        } finally {
            setSaving(false);
        }
    };

    const remove = async (d) => {
        const msg =
            d.count > 0
                ? `"${d.name}" has ${d.count} employee(s). Delete it anyway?`
                : `Delete department "${d.name}"?`;
        if (!window.confirm(msg)) return;

        setPageError('');
        try {
            await deleteDepartment(d.id);
            await load();
            setNotice('Department deleted.');
        } catch (err) {
            setPageError(err.message);
        }
    };

    if (loading) return <p className="dm-muted">Loading departments…</p>;

    return (
        <>
            <style>{CSS}</style>

            <div className="dm-page">
                <div className="dm-header">
                    <div>

                        <h1 className="dm-h1">Department Management</h1>
                        <p className="dm-muted">
                            Organise your company into departments and see who belongs where.
                        </p>
                    </div>
                    <button className="dm-btn dm-btn-primary" onClick={openNew}>
                        <Plus size={16} /> New department
                    </button>
                </div>

                {pageError && (
                    <div className="dm-alert dm-alert-error">
                        <AlertCircle size={16} /> {pageError}
                    </div>
                )}
                {notice && (
                    <div className="dm-alert dm-alert-success">
                        <CheckCircle2 size={16} /> {notice}
                    </div>
                )}

                <div className="dm-card">
                    <div className="dm-card-head">
                        <div>
                            <div className="dm-card-title">All departments</div>
                            <div className="dm-muted-sm">{departments.length} total</div>
                        </div>
                        <div className="dm-search">
                            <Search size={15} />
                            <input
                                placeholder="Search departments…"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {rows.length === 0 ? (
                        <div className="dm-empty">
                            {departments.length === 0
                                ? 'No departments yet. Create your first one.'
                                : `No departments match “${query}”.`}
                        </div>
                    ) : (
                        <div className="dm-table-wrap">
                            <table className="dm-table">
                                <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Description</th>
                                    <th>Employees</th>
                                    <th className="dm-right">Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {rows.map((d) => (
                                    <tr key={d.id}>
                                        <td>
                                            <div className="dm-name">
                                                    <span className="dm-icon">
                                                        <Building2 size={16} />
                                                    </span>
                                                {d.name}
                                            </div>
                                        </td>
                                        <td className="dm-desc">{d.description || '—'}</td>
                                        <td>
                                                <span className="dm-pill">
                                                    <Users size={13} /> {d.count}
                                                </span>
                                        </td>
                                        <td className="dm-right">
                                            <button
                                                className="dm-icon-btn"
                                                onClick={() => openEdit(d)}
                                                title="Edit"
                                                aria-label={`Edit ${d.name}`}
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                className="dm-icon-btn dm-danger"
                                                onClick={() => remove(d)}
                                                title="Delete"
                                                aria-label={`Delete ${d.name}`}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add / edit modal */}
            {modal !== null && (
                <div className="dm-overlay" onClick={closeModal}>
                    <div
                        className="dm-modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="dm-modal-head">
                            <div className="dm-card-title">
                                {modal === 'new' ? 'New department' : 'Edit department'}
                            </div>
                            <button className="dm-icon-btn" onClick={closeModal} aria-label="Close">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="dm-modal-body">
                            {formError && !Object.keys(fieldErrors).length && (
                                <div className="dm-alert dm-alert-error">
                                    <AlertCircle size={16} /> {formError}
                                </div>
                            )}

                            <label className="dm-label">Name</label>
                            <input
                                className="dm-input"
                                autoFocus
                                maxLength={100}
                                placeholder="e.g. Engineering"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                            {fieldErrors.name && (
                                <div className="dm-field-error">{fieldErrors.name}</div>
                            )}

                            <label className="dm-label" style={{ marginTop: 14 }}>
                                Description
                            </label>
                            <textarea
                                className="dm-input dm-textarea"
                                maxLength={255}
                                placeholder="What does this department do?"
                                value={form.description}
                                onChange={(e) =>
                                    setForm({ ...form, description: e.target.value })
                                }
                            />
                            {fieldErrors.description && (
                                <div className="dm-field-error">{fieldErrors.description}</div>
                            )}
                        </div>

                        <div className="dm-modal-foot">
                            <button
                                className="dm-btn dm-btn-ghost"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                className="dm-btn dm-btn-primary"
                                onClick={save}
                                disabled={saving || !form.name.trim()}
                            >
                                {saving
                                    ? 'Saving…'
                                    : modal === 'new'
                                        ? 'Create department'
                                        : 'Save changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const CSS = `
.dm-page {
    --dm-accent: #6366f1;
    --dm-accent-soft: rgba(99, 102, 241, 0.13);
    --dm-surface: var(--bg-card, #ffffff);
    --dm-line: var(--border, #e5e7eb);
    --dm-text: var(--text-primary, #111827);
    --dm-sub: var(--text-secondary, #6b7280);
    color: var(--dm-text);
    max-width: 1280px;
}

.dm-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
    flex-wrap: wrap;
}
.dm-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
    padding: 0;
    border: none;
    background: none;
    color: var(--dm-sub);
    font-size: 0.8rem;
    cursor: pointer;
}
.dm-back:hover { color: var(--dm-text); }
.dm-h1 { margin: 0 0 4px; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.3px; }
.dm-muted { margin: 0; color: var(--dm-sub); font-size: 0.9rem; }
.dm-muted-sm { color: var(--dm-sub); font-size: 0.78rem; }

.dm-card {
    background: var(--dm-surface);
    border: 1px solid var(--dm-line);
    border-radius: 14px;
    overflow: hidden;
}
.dm-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 18px;
    border-bottom: 1px solid var(--dm-line);
    flex-wrap: wrap;
}
.dm-card-title { font-size: 1rem; font-weight: 650; }

.dm-search {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 280px;
    max-width: 100%;
    padding: 0 12px;
    border: 1px solid var(--dm-line);
    border-radius: 9px;
    color: var(--dm-sub);
}
.dm-search input {
    flex: 1;
    height: 38px;
    border: none;
    outline: none;
    background: transparent;
    color: var(--dm-text);
    font-size: 0.88rem;
}

.dm-table-wrap { overflow-x: auto; }
.dm-table { width: 100%; border-collapse: collapse; }
.dm-table th {
    padding: 12px 18px;
    text-align: left;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: var(--dm-sub);
    border-bottom: 1px solid var(--dm-line);
    white-space: nowrap;
}
.dm-table td {
    padding: 14px 18px;
    font-size: 0.88rem;
    border-bottom: 1px solid var(--dm-line);
    vertical-align: middle;
}
.dm-table tbody tr:last-child td { border-bottom: none; }
.dm-table tbody tr:hover { background: rgba(127, 127, 127, 0.05); }
.dm-right { text-align: right !important; white-space: nowrap; }
.dm-desc { color: var(--dm-sub); max-width: 420px; }

.dm-name { display: flex; align-items: center; gap: 12px; font-weight: 600; }
.dm-icon {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: var(--dm-accent-soft);
    color: var(--dm-accent);
}
.dm-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    border-radius: 12px;
    font-size: 0.78rem;
    font-weight: 600;
    background: rgba(127, 127, 127, 0.12);
}

.dm-icon-btn {
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-left: 4px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: var(--dm-sub);
    cursor: pointer;
}
.dm-icon-btn:hover { background: rgba(127, 127, 127, 0.12); color: var(--dm-text); }
.dm-icon-btn.dm-danger:hover { background: rgba(239, 68, 68, 0.12); color: #ef4444; }

.dm-empty {
    padding: 40px 20px;
    text-align: center;
    color: var(--dm-sub);
    font-size: 0.9rem;
}

.dm-alert {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 14px;
    margin-bottom: 16px;
    border-radius: 10px;
    font-size: 0.85rem;
}
.dm-alert-error { background: rgba(239, 68, 68, 0.12); color: #f87171; }
.dm-alert-success { background: rgba(16, 185, 129, 0.12); color: #34d399; }

.dm-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    border: 1px solid transparent;
    border-radius: 9px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
}
.dm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.dm-btn-primary { background: var(--dm-accent); color: #fff; }
.dm-btn-primary:not(:disabled):hover { opacity: 0.9; }
.dm-btn-ghost { background: transparent; color: var(--dm-text); border-color: var(--dm-line); }
.dm-btn-ghost:not(:disabled):hover { background: rgba(127, 127, 127, 0.08); }

/* Modal */
.dm-overlay {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0, 0, 0, 0.55);
}
.dm-modal {
    width: 100%;
    max-width: 460px;
    background: var(--bg-card, #ffffff);
    color: var(--text-primary, #111827);
    border: 1px solid var(--border, #e5e7eb);
    border-radius: 14px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}
.dm-modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    border-bottom: 1px solid var(--border, #e5e7eb);
}
.dm-modal-body { padding: 18px; }
.dm-modal-foot {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 14px 18px;
    border-top: 1px solid var(--border, #e5e7eb);
}

.dm-label {
    display: block;
    margin-bottom: 6px;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--text-secondary, #6b7280);
}
.dm-input {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border: 1px solid var(--border, #e5e7eb);
    border-radius: 9px;
    background: transparent;
    color: var(--text-primary, #111827);
    font-size: 0.9rem;
    font-family: inherit;
}
.dm-input:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.13);
}
.dm-textarea { min-height: 90px; resize: vertical; }
.dm-field-error { margin-top: 5px; font-size: 0.75rem; color: #f87171; }
`;