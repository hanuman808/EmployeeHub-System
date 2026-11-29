import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ShieldCheck,
    Lock,
    Plus,
    Search,
    Trash2,
    Save,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

import {
    getAllRoles,
    getPermissions,
    createRole,
    updateRole,
    deleteRole,
} from '../services/employeeApi.jsx';

const EMPTY_FORM = { name: '', description: '', permissionCodes: [] };

const sameSet = (a, b) =>
    a.length === b.length && a.every((x) => b.includes(x));

const prettify = (text) => String(text).replace(/_/g, ' ').toLowerCase();

// Checkbox that supports the "some selected" (indeterminate) state
function GroupCheckbox({ checked, indeterminate, disabled, onChange }) {
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) ref.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
        <input
            ref={ref}
            type="checkbox"
            className="rp-check"
            checked={checked}
            disabled={disabled}
            onChange={onChange}
        />
    );
}

export default function RolesPermissions() {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [selectedId, setSelectedId] = useState(null); // null = creating
    const [form, setForm] = useState(EMPTY_FORM);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const load = async () => {
        const [r, p] = await Promise.all([getAllRoles(), getPermissions()]);
        setRoles(r);
        setPermissions(p);
    };

    useEffect(() => {
        load()
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    // Auto-hide the success message
    useEffect(() => {
        if (!notice) return undefined;
        const t = setTimeout(() => setNotice(''), 3000);
        return () => clearTimeout(t);
    }, [notice]);

    const selected = roles.find((r) => r.id === selectedId);
    const locked = selected?.name === 'ADMIN'; // only ADMIN is fully protected
    const canDelete = !!selectedId && !selected?.systemRole;

    const baseline = selected
        ? {
            name: selected.name,
            description: selected.description || '',
            permissionCodes: [...selected.permissions],
        }
        : EMPTY_FORM;

    const dirty =
        form.name !== baseline.name ||
        form.description !== baseline.description ||
        !sameSet(form.permissionCodes, baseline.permissionCodes);

    const selectRole = (role) => {
        setError('');
        setNotice('');
        setQuery('');
        setSelectedId(role.id);
        setForm({
            name: role.name,
            description: role.description || '',
            permissionCodes: [...role.permissions],
        });
    };

    const newRole = () => {
        setError('');
        setNotice('');
        setQuery('');
        setSelectedId(null);
        setForm(EMPTY_FORM);
    };

    // Filter by search, then group by module
    const grouped = useMemo(() => {
        const q = query.trim().toLowerCase();
        const map = {};

        permissions.forEach((p) => {
            const module = p.module || p.code.split('_')[0] || 'General';
            const haystack =
                `${module} ${p.code} ${p.description || ''}`.toLowerCase();

            if (q && !haystack.includes(q)) return;
            (map[module] ||= []).push(p);
        });

        return map;
    }, [permissions, query]);

    const visibleCodes = useMemo(
        () => Object.values(grouped).flat().map((p) => p.code),
        [grouped]
    );

    const toggle = (code) => {
        if (locked) return;
        setForm((f) => ({
            ...f,
            permissionCodes: f.permissionCodes.includes(code)
                ? f.permissionCodes.filter((c) => c !== code)
                : [...f.permissionCodes, code],
        }));
    };

    const setMany = (codes, on) => {
        if (locked) return;
        setForm((f) => ({
            ...f,
            permissionCodes: on
                ? [...new Set([...f.permissionCodes, ...codes])]
                : f.permissionCodes.filter((c) => !codes.includes(c)),
        }));
    };

    const save = async () => {
        setSaving(true);
        setError('');
        try {
            const payload = {
                name: form.name,
                description: form.description,
                permissionCodes: form.permissionCodes,
            };
            const creating = !selectedId;
            const saved = creating
                ? await createRole(payload)
                : await updateRole(selectedId, payload);

            await load();
            setSelectedId(saved.id);
            setNotice(creating ? 'Role created.' : 'Changes saved.');
        } catch (e) {
            setError(e.message);
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(`Delete role "${selected.name}"? This can’t be undone.`)) {
            return;
        }
        setError('');
        try {
            await deleteRole(selectedId);
            await load();
            newRole();
            setNotice('Role deleted.');
        } catch (e) {
            setError(e.message);
        }
    };

    const discard = () => {
        setError('');
        setForm(baseline);
    };

    if (loading) {
        return <p className="rp-muted">Loading roles…</p>;
    }

    const totalPerms = permissions.length;
    const selectedCount = form.permissionCodes.length;

    return (
        <>
            <style>{CSS}</style>

            <div className="rp-page">
                {/* Page header */}
                <div className="rp-header">
                    <div>
                        <h1 className="rp-h1">Roles &amp; Permissions</h1>
                        <p className="rp-muted">
                            Control what each role can see and do across EmployeeHub.
                        </p>
                    </div>
                </div>

                <div className="rp-layout">
                    {/* ---------- Role list ---------- */}
                    <aside className="rp-card rp-list">
                        <div className="rp-card-head">
                            <div>
                                <div className="rp-card-title">Roles</div>
                                <div className="rp-muted-sm">{roles.length} total</div>
                            </div>
                            <button className="rp-btn rp-btn-primary" onClick={newRole}>
                                <Plus size={16} /> New role
                            </button>
                        </div>

                        <div className="rp-role-items">
                            {roles.map((r) => (
                                <button
                                    key={r.id}
                                    className={`rp-role ${r.id === selectedId ? 'active' : ''}`}
                                    onClick={() => selectRole(r)}
                                >
                                    <span className="rp-role-icon">
                                        {r.systemRole ? (
                                            <Lock size={15} />
                                        ) : (
                                            <ShieldCheck size={16} />
                                        )}
                                    </span>
                                    <span className="rp-role-text">
                                        <span className="rp-role-name">{prettify(r.name)}</span>
                                        <span className="rp-muted-sm">
                                            {r.permissions.length} permission
                                            {r.permissions.length === 1 ? '' : 's'}
                                        </span>
                                    </span>
                                    {r.systemRole && <span className="rp-tag">System</span>}
                                </button>
                            ))}
                        </div>
                    </aside>

                    {/* ---------- Editor ---------- */}
                    <section className="rp-card rp-editor">
                        <div className="rp-card-head">
                            <div>
                                <div className="rp-card-title">
                                    {selectedId ? prettify(selected?.name || '') : 'New role'}
                                    {selected?.systemRole && <span className="rp-tag">System</span>}
                                </div>
                                <div className="rp-muted-sm">
                                    {selectedId
                                        ? 'Edit this role’s details and access.'
                                        : 'Name the role and choose its access.'}
                                </div>
                            </div>
                            <div className="rp-counter">
                                <strong>{selectedCount}</strong> / {totalPerms} permissions
                            </div>
                        </div>

                        <div className="rp-body">
                            {locked && (
                                <div className="rp-alert rp-alert-info">
                                    <Lock size={16} />
                                    The Admin role always has full access, so it can’t be changed.
                                </div>
                            )}
                            {error && (
                                <div className="rp-alert rp-alert-error">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}
                            {notice && (
                                <div className="rp-alert rp-alert-success">
                                    <CheckCircle2 size={16} />
                                    {notice}
                                </div>
                            )}

                            {/* Details */}
                            <div className="rp-fields">
                                <div>
                                    <label className="rp-label">Role name</label>
                                    <input
                                        className="rp-input"
                                        placeholder="e.g. HR_MANAGER"
                                        value={form.name}
                                        disabled={locked || !!selectedId}
                                        maxLength={50}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                name: e.target.value
                                                    .toUpperCase()
                                                    .replace(/[^A-Z0-9_]/g, '_'),
                                            })
                                        }
                                    />
                                    <div className="rp-hint">
                                        {selectedId
                                            ? 'The name can’t be changed after creation.'
                                            : 'Uppercase letters, numbers and underscores only.'}
                                    </div>
                                </div>
                                <div>
                                    <label className="rp-label">Description</label>
                                    <input
                                        className="rp-input"
                                        placeholder="What is this role for?"
                                        value={form.description}
                                        disabled={locked}
                                        maxLength={255}
                                        onChange={(e) =>
                                            setForm({ ...form, description: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Permissions toolbar */}
                            <div className="rp-toolbar">
                                <div className="rp-search">
                                    <Search size={15} />
                                    <input
                                        placeholder="Search permissions…"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                    />
                                </div>
                                {!locked && (
                                    <div className="rp-toolbar-actions">
                                        <button
                                            className="rp-link"
                                            onClick={() => setMany(visibleCodes, true)}
                                        >
                                            Select all
                                        </button>
                                        <span className="rp-dot">·</span>
                                        <button
                                            className="rp-link"
                                            onClick={() => setMany(visibleCodes, false)}
                                        >
                                            Clear
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Permission groups */}
                            {Object.keys(grouped).length === 0 ? (
                                <div className="rp-empty">
                                    No permissions match “{query}”.
                                </div>
                            ) : (
                                <div className="rp-groups">
                                    {Object.entries(grouped).map(([module, items]) => {
                                        const codes = items.map((p) => p.code);
                                        const on = codes.filter((c) =>
                                            form.permissionCodes.includes(c)
                                        ).length;

                                        return (
                                            <div key={module} className="rp-group">
                                                <label className="rp-group-head">
                                                    <GroupCheckbox
                                                        checked={on === codes.length}
                                                        indeterminate={on > 0 && on < codes.length}
                                                        disabled={locked}
                                                        onChange={() =>
                                                            setMany(codes, on !== codes.length)
                                                        }
                                                    />
                                                    <span className="rp-group-name">
                                                        {prettify(module)}
                                                    </span>
                                                    <span className="rp-group-count">
                                                        {on}/{codes.length}
                                                    </span>
                                                </label>

                                                {items.map((p) => (
                                                    <label
                                                        key={p.code}
                                                        className="rp-perm"
                                                        title={p.code}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            className="rp-check"
                                                            checked={form.permissionCodes.includes(
                                                                p.code
                                                            )}
                                                            disabled={locked}
                                                            onChange={() => toggle(p.code)}
                                                        />
                                                        <span>{p.description || prettify(p.code)}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Sticky action bar */}
                        {!locked && (
                            <div className="rp-footer">
                                <div className="rp-footer-left">
                                    {canDelete && (
                                        <button
                                            className="rp-btn rp-btn-danger"
                                            onClick={remove}
                                        >
                                            <Trash2 size={15} /> Delete role
                                        </button>
                                    )}
                                </div>
                                <div className="rp-footer-right">
                                    {dirty && (
                                        <span className="rp-unsaved">Unsaved changes</span>
                                    )}
                                    <button
                                        className="rp-btn rp-btn-ghost"
                                        onClick={discard}
                                        disabled={!dirty || saving}
                                    >
                                        Discard
                                    </button>
                                    <button
                                        className="rp-btn rp-btn-primary"
                                        onClick={save}
                                        disabled={saving || !dirty || !form.name.trim()}
                                    >
                                        <Save size={15} />
                                        {saving
                                            ? 'Saving…'
                                            : selectedId
                                                ? 'Save changes'
                                                : 'Create role'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

// ---------------------------------------------------------------------------
// Styles (use the app's theme variables, with sensible fallbacks)
// ---------------------------------------------------------------------------

const CSS = `
.rp-page {
    --rp-accent: #6366f1;
    --rp-accent-soft: rgba(99, 102, 241, 0.13);
    --rp-surface: var(--bg-card, #ffffff);
    --rp-line: var(--border, #e5e7eb);
    --rp-text: var(--text-primary, #111827);
    --rp-sub: var(--text-secondary, #6b7280);
    color: var(--rp-text);
    max-width: 1280px;
}

.rp-header { margin-bottom: 20px; }
.rp-h1 { margin: 0 0 4px; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.3px; }
.rp-muted { margin: 0; color: var(--rp-sub); font-size: 0.9rem; }
.rp-muted-sm { color: var(--rp-sub); font-size: 0.78rem; }

.rp-layout {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 20px;
    align-items: start;
}

.rp-card {
    background: var(--rp-surface);
    border: 1px solid var(--rp-line);
    border-radius: 14px;
    overflow: hidden;
}

.rp-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 18px;
    border-bottom: 1px solid var(--rp-line);
}

.rp-card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1rem;
    font-weight: 650;
    text-transform: capitalize;
}

/* Role list */
.rp-role-items {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 70vh;
    overflow-y: auto;
}

.rp-role {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: transparent;
    color: var(--rp-text);
    text-align: left;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
}
.rp-role:hover { background: rgba(127, 127, 127, 0.08); }
.rp-role.active {
    background: var(--rp-accent-soft);
    border-color: rgba(99, 102, 241, 0.3);
}

.rp-role-icon {
    width: 34px;
    height: 34px;
    min-width: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: var(--rp-accent-soft);
    color: var(--rp-accent);
}

.rp-role-text { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.rp-role-name {
    font-size: 0.88rem;
    font-weight: 600;
    text-transform: capitalize;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.rp-tag {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    padding: 3px 7px;
    border-radius: 6px;
    color: var(--rp-sub);
    background: rgba(127, 127, 127, 0.14);
}

/* Editor */
.rp-counter {
    font-size: 0.8rem;
    color: var(--rp-sub);
    padding: 6px 12px;
    border: 1px solid var(--rp-line);
    border-radius: 20px;
    white-space: nowrap;
}
.rp-counter strong { color: var(--rp-text); }

.rp-body { padding: 18px; }

.rp-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 22px;
}

.rp-label {
    display: block;
    margin-bottom: 6px;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--rp-sub);
}

.rp-input {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border: 1px solid var(--rp-line);
    border-radius: 9px;
    background: transparent;
    color: var(--rp-text);
    font-size: 0.9rem;
    transition: border-color 0.15s, box-shadow 0.15s;
}
.rp-input:focus {
    outline: none;
    border-color: var(--rp-accent);
    box-shadow: 0 0 0 3px var(--rp-accent-soft);
}
.rp-input:disabled { opacity: 0.6; cursor: not-allowed; }
.rp-hint { margin-top: 5px; font-size: 0.72rem; color: var(--rp-sub); }

/* Toolbar */
.rp-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;
}

.rp-search {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 200px;
    max-width: 340px;
    padding: 0 12px;
    border: 1px solid var(--rp-line);
    border-radius: 9px;
    color: var(--rp-sub);
}
.rp-search input {
    flex: 1;
    height: 38px;
    border: none;
    outline: none;
    background: transparent;
    color: var(--rp-text);
    font-size: 0.88rem;
}

.rp-toolbar-actions { display: flex; align-items: center; gap: 8px; }
.rp-dot { color: var(--rp-sub); }
.rp-link {
    border: none;
    background: none;
    color: var(--rp-accent);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    padding: 0;
}
.rp-link:hover { text-decoration: underline; }

/* Permission groups */
.rp-groups {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
}

.rp-group {
    border: 1px solid var(--rp-line);
    border-radius: 12px;
    padding: 6px 14px 10px;
}

.rp-group-head {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--rp-line);
    cursor: pointer;
}
.rp-group-name {
    flex: 1;
    font-size: 0.86rem;
    font-weight: 650;
    text-transform: capitalize;
}
.rp-group-count {
    font-size: 0.72rem;
    color: var(--rp-sub);
    background: rgba(127, 127, 127, 0.12);
    padding: 2px 8px;
    border-radius: 10px;
}

.rp-perm {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    font-size: 0.85rem;
    cursor: pointer;
}

.rp-check {
    width: 16px;
    height: 16px;
    accent-color: var(--rp-accent);
    cursor: pointer;
}
.rp-check:disabled { cursor: not-allowed; }

.rp-empty {
    padding: 28px;
    text-align: center;
    color: var(--rp-sub);
    border: 1px dashed var(--rp-line);
    border-radius: 12px;
    font-size: 0.9rem;
}

/* Alerts */
.rp-alert {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 14px;
    margin-bottom: 16px;
    border-radius: 10px;
    font-size: 0.85rem;
}
.rp-alert-info { background: rgba(99, 102, 241, 0.1); color: #818cf8; }
.rp-alert-error { background: rgba(239, 68, 68, 0.12); color: #f87171; }
.rp-alert-success { background: rgba(16, 185, 129, 0.12); color: #34d399; }

/* Footer */
.rp-footer {
    position: sticky;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 18px;
    background: var(--rp-surface);
    border-top: 1px solid var(--rp-line);
}
.rp-footer-right { display: flex; align-items: center; gap: 10px; }
.rp-unsaved { font-size: 0.78rem; color: #f59e0b; margin-right: 4px; }

/* Buttons */
.rp-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    border: 1px solid transparent;
    border-radius: 9px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s, background 0.15s;
}
.rp-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rp-btn-primary { background: var(--rp-accent); color: #fff; }
.rp-btn-primary:not(:disabled):hover { opacity: 0.9; }
.rp-btn-ghost {
    background: transparent;
    color: var(--rp-text);
    border-color: var(--rp-line);
}
.rp-btn-ghost:not(:disabled):hover { background: rgba(127, 127, 127, 0.08); }
.rp-btn-danger {
    background: transparent;
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.4);
}
.rp-btn-danger:hover { background: rgba(239, 68, 68, 0.08); }

@media (max-width: 1000px) {
    .rp-layout { grid-template-columns: 1fr; }
    .rp-role-items { max-height: 260px; }
}

@media (max-width: 640px) {
    .rp-fields { grid-template-columns: 1fr; }
    .rp-footer { flex-direction: column-reverse; align-items: stretch; }
    .rp-footer-right { justify-content: flex-end; }
}
`;
