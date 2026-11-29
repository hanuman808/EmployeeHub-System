import { useEffect, useMemo, useState } from 'react';
import {
    Briefcase,
    Plus,
    Pencil,
    Trash2,
    X,
    Users,
    UserPlus,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';

import {
    getJobs,
    createJob,
    updateJob,
    setJobStatus,
    deleteJob,
    getCandidates,
    addCandidate,
    moveCandidate,
    deleteCandidate,
    getDepartments,
} from '../services/employeeApi.jsx';

const STAGES = [
    { id: 'APPLIED', label: 'Applied' },
    { id: 'SCREENING', label: 'Screening' },
    { id: 'INTERVIEW', label: 'Interview' },
    { id: 'OFFER', label: 'Offer' },
    { id: 'HIRED', label: 'Hired' },
    { id: 'REJECTED', label: 'Rejected' },
];

const TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];

const EMPTY_JOB = {
    title: '',
    departmentId: '',
    location: '',
    employmentType: 'Full-time',
    openings: 1,
    description: '',
};

const EMPTY_CANDIDATE = { jobId: '', name: '', email: '', phone: '', notes: '' };

export default function Recruitment() {
    const [tab, setTab] = useState('jobs'); // 'jobs' | 'pipeline'
    const [jobs, setJobs] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [filterJob, setFilterJob] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState('');
    const [notice, setNotice] = useState('');

    // Job modal: null = closed, 'new' = creating, job object = editing
    const [jobModal, setJobModal] = useState(null);
    const [jobForm, setJobForm] = useState(EMPTY_JOB);

    // Candidate modal
    const [candModal, setCandModal] = useState(false);
    const [candForm, setCandForm] = useState(EMPTY_CANDIDATE);

    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const load = async () => {
        const [j, c, d] = await Promise.all([
            getJobs(),
            getCandidates(),
            getDepartments().catch(() => []),
        ]);
        setJobs(Array.isArray(j) ? j : []);
        setCandidates(Array.isArray(c) ? c : []);
        setDepartments(Array.isArray(d) ? d : []);
    };

    useEffect(() => {
        load()
            .catch((e) => setPageError(e.message))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!notice) return undefined;
        const t = setTimeout(() => setNotice(''), 3000);
        return () => clearTimeout(t);
    }, [notice]);

    const deptName = (id) => departments.find((d) => d.id === id)?.name || '—';
    const openJobs = jobs.filter((j) => j.status === 'OPEN');

    const visibleCandidates = useMemo(
        () =>
            filterJob
                ? candidates.filter((c) => String(c.jobId) === String(filterJob))
                : candidates,
        [candidates, filterJob]
    );

    const resetFormState = () => {
        setFormError('');
        setFieldErrors({});
    };

    // ----- Jobs -----

    const openNewJob = () => {
        resetFormState();
        setJobForm(EMPTY_JOB);
        setJobModal('new');
    };

    const openEditJob = (job) => {
        resetFormState();
        setJobForm({
            title: job.title || '',
            departmentId: job.departmentId ?? '',
            location: job.location || '',
            employmentType: job.employmentType || 'Full-time',
            openings: job.openings || 1,
            description: job.description || '',
        });
        setJobModal(job);
    };

    const saveJob = async () => {
        setSaving(true);
        resetFormState();
        try {
            const payload = {
                title: jobForm.title.trim(),
                departmentId: jobForm.departmentId === '' ? null : Number(jobForm.departmentId),
                location: jobForm.location.trim(),
                employmentType: jobForm.employmentType,
                openings: Number(jobForm.openings) || 1,
                description: jobForm.description.trim(),
            };
            const creating = jobModal === 'new';

            if (creating) await createJob(payload);
            else await updateJob(jobModal.id, payload);

            await load();
            setJobModal(null);
            setNotice(creating ? 'Job created.' : 'Job updated.');
        } catch (e) {
            setFormError(e.message);
            setFieldErrors(e.fieldErrors || {});
        } finally {
            setSaving(false);
        }
    };

    const toggleJob = async (job) => {
        setPageError('');
        try {
            await setJobStatus(job.id, job.status === 'OPEN' ? 'CLOSED' : 'OPEN');
            await load();
            setNotice(job.status === 'OPEN' ? 'Job closed.' : 'Job reopened.');
        } catch (e) {
            setPageError(e.message);
        }
    };

    const removeJob = async (job) => {
        if (!window.confirm(`Delete job "${job.title}"?`)) return;
        setPageError('');
        try {
            await deleteJob(job.id);
            await load();
            setNotice('Job deleted.');
        } catch (e) {
            setPageError(e.message);
        }
    };

    // ----- Candidates -----

    const openNewCandidate = () => {
        resetFormState();
        setCandForm({
            ...EMPTY_CANDIDATE,
            jobId: filterJob || openJobs[0]?.id || '',
        });
        setCandModal(true);
    };

    const saveCandidate = async () => {
        setSaving(true);
        resetFormState();
        try {
            await addCandidate({
                jobId: Number(candForm.jobId),
                name: candForm.name.trim(),
                email: candForm.email.trim(),
                phone: candForm.phone.trim(),
                notes: candForm.notes.trim(),
            });
            await load();
            setCandModal(false);
            setNotice('Candidate added.');
        } catch (e) {
            setFormError(e.message);
            setFieldErrors(e.fieldErrors || {});
        } finally {
            setSaving(false);
        }
    };

    const changeStage = async (candidate, stage) => {
        if (stage === candidate.stage) return;
        setPageError('');
        const previous = candidates;
        setCandidates((list) =>
            list.map((c) => (c.id === candidate.id ? { ...c, stage } : c))
        );
        try {
            await moveCandidate(candidate.id, stage);
        } catch (e) {
            setCandidates(previous);
            setPageError(e.message);
        }
    };

    const removeCandidate = async (candidate) => {
        if (!window.confirm(`Remove ${candidate.name}?`)) return;
        setPageError('');
        try {
            await deleteCandidate(candidate.id);
            await load();
            setNotice('Candidate removed.');
        } catch (e) {
            setPageError(e.message);
        }
    };

    if (loading) return <p className="rc-muted">Loading recruitment…</p>;

    const fieldError = (name) =>
        fieldErrors[name] ? <div className="rc-field-error">{fieldErrors[name]}</div> : null;

    return (
        <>
            <style>{CSS}</style>

            <div className="rc-page">
                <div className="rc-header">
                    <div>
                        <h1 className="rc-h1">Recruitment</h1>
                        <p className="rc-muted">
                            Post jobs, track candidates through each hiring stage.
                        </p>
                    </div>
                    {tab === 'jobs' ? (
                        <button className="rc-btn rc-btn-primary" onClick={openNewJob}>
                            <Plus size={16} /> New job
                        </button>
                    ) : (
                        <button
                            className="rc-btn rc-btn-primary"
                            onClick={openNewCandidate}
                            disabled={openJobs.length === 0}
                            title={openJobs.length === 0 ? 'Create an open job first' : undefined}
                        >
                            <UserPlus size={16} /> Add candidate
                        </button>
                    )}
                </div>

                <div className="rc-tabs">
                    <button
                        className={`rc-tab ${tab === 'jobs' ? 'active' : ''}`}
                        onClick={() => setTab('jobs')}
                    >
                        <Briefcase size={15} /> Jobs ({jobs.length})
                    </button>
                    <button
                        className={`rc-tab ${tab === 'pipeline' ? 'active' : ''}`}
                        onClick={() => setTab('pipeline')}
                    >
                        <Users size={15} /> Pipeline ({candidates.length})
                    </button>
                </div>

                {pageError && (
                    <div className="rc-alert rc-alert-error">
                        <AlertCircle size={16} /> {pageError}
                    </div>
                )}
                {notice && (
                    <div className="rc-alert rc-alert-success">
                        <CheckCircle2 size={16} /> {notice}
                    </div>
                )}

                {/* ---------------- JOBS TAB ---------------- */}
                {tab === 'jobs' && (
                    <div className="rc-card">
                        {jobs.length === 0 ? (
                            <div className="rc-empty">No jobs yet. Create your first opening.</div>
                        ) : (
                            <div className="rc-table-wrap">
                                <table className="rc-table">
                                    <thead>
                                    <tr>
                                        <th>Job</th>
                                        <th>Department</th>
                                        <th>Type</th>
                                        <th>Openings</th>
                                        <th>Candidates</th>
                                        <th>Status</th>
                                        <th className="rc-right">Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {jobs.map((job) => (
                                        <tr key={job.id}>
                                            <td>
                                                <div className="rc-strong">{job.title}</div>
                                                <div className="rc-muted-sm">{job.location || '—'}</div>
                                            </td>
                                            <td>{deptName(job.departmentId)}</td>
                                            <td>{job.employmentType || '—'}</td>
                                            <td>{job.openings}</td>
                                            <td>
                                                    <span className="rc-pill">
                                                        <Users size={13} /> {job.candidateCount}
                                                    </span>
                                            </td>
                                            <td>
                                                    <span
                                                        className={`rc-status ${
                                                            job.status === 'OPEN' ? 'open' : 'closed'
                                                        }`}
                                                    >
                                                        {job.status === 'OPEN' ? 'Open' : 'Closed'}
                                                    </span>
                                            </td>
                                            <td className="rc-right">
                                                <button
                                                    className="rc-link"
                                                    onClick={() => toggleJob(job)}
                                                >
                                                    {job.status === 'OPEN' ? 'Close' : 'Reopen'}
                                                </button>
                                                <button
                                                    className="rc-icon-btn"
                                                    onClick={() => openEditJob(job)}
                                                    aria-label={`Edit ${job.title}`}
                                                >
                                                    <Pencil size={15} />
                                                </button>
                                                <button
                                                    className="rc-icon-btn rc-danger"
                                                    onClick={() => removeJob(job)}
                                                    aria-label={`Delete ${job.title}`}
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
                )}

                {/* ---------------- PIPELINE TAB ---------------- */}
                {tab === 'pipeline' && (
                    <>
                        <div className="rc-filter">
                            <label className="rc-label">Filter by job</label>
                            <select
                                className="rc-input"
                                value={filterJob}
                                onChange={(e) => setFilterJob(e.target.value)}
                            >
                                <option value="">All jobs</option>
                                {jobs.map((j) => (
                                    <option key={j.id} value={j.id}>
                                        {j.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="rc-board">
                            {STAGES.map((stage) => {
                                const items = visibleCandidates.filter((c) => c.stage === stage.id);
                                return (
                                    <div key={stage.id} className="rc-column">
                                        <div className="rc-column-head">
                                            <span>{stage.label}</span>
                                            <span className="rc-count">{items.length}</span>
                                        </div>

                                        {items.length === 0 && (
                                            <div className="rc-column-empty">No candidates</div>
                                        )}

                                        {items.map((c) => (
                                            <div key={c.id} className="rc-cand">
                                                <div className="rc-cand-top">
                                                    <div className="rc-strong">{c.name}</div>
                                                    <button
                                                        className="rc-icon-btn rc-danger"
                                                        onClick={() => removeCandidate(c)}
                                                        aria-label={`Remove ${c.name}`}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                                <div className="rc-muted-sm">{c.email}</div>
                                                <div className="rc-cand-job">{c.jobTitle || 'Unknown job'}</div>
                                                <select
                                                    className="rc-input rc-small"
                                                    value={c.stage}
                                                    onChange={(e) => changeStage(c, e.target.value)}
                                                    aria-label={`Stage for ${c.name}`}
                                                >
                                                    {STAGES.map((s) => (
                                                        <option key={s.id} value={s.id}>
                                                            {s.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {/* ---------------- JOB MODAL ---------------- */}
            {jobModal !== null && (
                <div className="rc-overlay" onMouseDown={(e) => e.target === e.currentTarget && !saving && setJobModal(null)}>
                    <div className="rc-modal" role="dialog" aria-modal="true">
                        <div className="rc-modal-head">
                            <div className="rc-strong">
                                {jobModal === 'new' ? 'New job' : 'Edit job'}
                            </div>
                            <button className="rc-icon-btn" onClick={() => !saving && setJobModal(null)} aria-label="Close">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="rc-modal-body">
                            {formError && !Object.keys(fieldErrors).length && (
                                <div className="rc-alert rc-alert-error">
                                    <AlertCircle size={16} /> {formError}
                                </div>
                            )}

                            <label className="rc-label">Job title</label>
                            <input
                                className="rc-input"
                                autoFocus
                                maxLength={150}
                                placeholder="e.g. Senior Accountant"
                                value={jobForm.title}
                                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                            />
                            {fieldError('title')}

                            <div className="rc-grid">
                                <div>
                                    <label className="rc-label">Department</label>
                                    <select
                                        className="rc-input"
                                        value={jobForm.departmentId}
                                        onChange={(e) => setJobForm({ ...jobForm, departmentId: e.target.value })}
                                    >
                                        <option value="">None</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="rc-label">Type</label>
                                    <select
                                        className="rc-input"
                                        value={jobForm.employmentType}
                                        onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                                    >
                                        {TYPES.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="rc-label">Location</label>
                                    <input
                                        className="rc-input"
                                        maxLength={100}
                                        placeholder="e.g. Pune"
                                        value={jobForm.location}
                                        onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="rc-label">Openings</label>
                                    <input
                                        type="number"
                                        min={1}
                                        className="rc-input"
                                        value={jobForm.openings}
                                        onChange={(e) => setJobForm({ ...jobForm, openings: e.target.value })}
                                    />
                                    {fieldError('openings')}
                                </div>
                            </div>

                            <label className="rc-label">Description</label>
                            <textarea
                                className="rc-input rc-textarea"
                                maxLength={2000}
                                placeholder="Responsibilities and requirements"
                                value={jobForm.description}
                                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                            />
                        </div>

                        <div className="rc-modal-foot">
                            <button className="rc-btn rc-btn-ghost" onClick={() => setJobModal(null)} disabled={saving}>
                                Cancel
                            </button>
                            <button
                                className="rc-btn rc-btn-primary"
                                onClick={saveJob}
                                disabled={saving || !jobForm.title.trim()}
                            >
                                {saving ? 'Saving…' : jobModal === 'new' ? 'Create job' : 'Save changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ---------------- CANDIDATE MODAL ---------------- */}
            {candModal && (
                <div className="rc-overlay" onMouseDown={(e) => e.target === e.currentTarget && !saving && setCandModal(false)}>
                    <div className="rc-modal" role="dialog" aria-modal="true">
                        <div className="rc-modal-head">
                            <div className="rc-strong">Add candidate</div>
                            <button className="rc-icon-btn" onClick={() => !saving && setCandModal(false)} aria-label="Close">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="rc-modal-body">
                            {formError && !Object.keys(fieldErrors).length && (
                                <div className="rc-alert rc-alert-error">
                                    <AlertCircle size={16} /> {formError}
                                </div>
                            )}

                            <label className="rc-label">Applying for</label>
                            <select
                                className="rc-input"
                                value={candForm.jobId}
                                onChange={(e) => setCandForm({ ...candForm, jobId: e.target.value })}
                            >
                                {openJobs.map((j) => (
                                    <option key={j.id} value={j.id}>{j.title}</option>
                                ))}
                            </select>
                            {fieldError('jobId')}

                            <label className="rc-label">Full name</label>
                            <input
                                className="rc-input"
                                autoFocus
                                maxLength={120}
                                value={candForm.name}
                                onChange={(e) => setCandForm({ ...candForm, name: e.target.value })}
                            />
                            {fieldError('name')}

                            <div className="rc-grid">
                                <div>
                                    <label className="rc-label">Email</label>
                                    <input
                                        type="email"
                                        className="rc-input"
                                        value={candForm.email}
                                        onChange={(e) => setCandForm({ ...candForm, email: e.target.value })}
                                    />
                                    {fieldError('email')}
                                </div>
                                <div>
                                    <label className="rc-label">Phone</label>
                                    <input
                                        className="rc-input"
                                        maxLength={30}
                                        value={candForm.phone}
                                        onChange={(e) => setCandForm({ ...candForm, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <label className="rc-label">Notes</label>
                            <textarea
                                className="rc-input rc-textarea"
                                maxLength={1000}
                                value={candForm.notes}
                                onChange={(e) => setCandForm({ ...candForm, notes: e.target.value })}
                            />
                        </div>

                        <div className="rc-modal-foot">
                            <button className="rc-btn rc-btn-ghost" onClick={() => setCandModal(false)} disabled={saving}>
                                Cancel
                            </button>
                            <button
                                className="rc-btn rc-btn-primary"
                                onClick={saveCandidate}
                                disabled={saving || !candForm.name.trim() || !candForm.email.trim() || !candForm.jobId}
                            >
                                {saving ? 'Saving…' : 'Add candidate'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const CSS = `
.rc-page,
.rc-overlay {
    --rc-accent: #6366f1;
    --rc-soft: rgba(99, 102, 241, 0.13);
    --rc-surface: var(--bg-card, #ffffff);
    --rc-line: var(--border, #e5e7eb);
    --rc-text: var(--text-primary, #111827);
    --rc-sub: var(--text-secondary, #6b7280);
}
.rc-page {
    color: var(--rc-text);
    max-width: 1400px;
}
.rc-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
.rc-h1 { margin: 0 0 4px; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.3px; }
.rc-muted { margin: 0; color: var(--rc-sub); font-size: 0.9rem; }
.rc-muted-sm { color: var(--rc-sub); font-size: 0.78rem; }
.rc-strong { font-weight: 600; }

.rc-tabs { display: flex; gap: 6px; margin-bottom: 16px; border-bottom: 1px solid var(--rc-line); }
.rc-tab { display: inline-flex; align-items: center; gap: 7px; padding: 10px 14px; border: none; border-bottom: 2px solid transparent; background: none; color: var(--rc-sub); font-size: 0.88rem; font-weight: 600; cursor: pointer; }
.rc-tab.active { color: var(--rc-accent); border-bottom-color: var(--rc-accent); }

.rc-card { background: var(--rc-surface); border: 1px solid var(--rc-line); border-radius: 14px; overflow: hidden; }
.rc-table-wrap { overflow-x: auto; }
.rc-table { width: 100%; border-collapse: collapse; }
.rc-table th { padding: 12px 16px; text-align: left; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; color: var(--rc-sub); border-bottom: 1px solid var(--rc-line); white-space: nowrap; }
.rc-table td { padding: 14px 16px; font-size: 0.88rem; border-bottom: 1px solid var(--rc-line); vertical-align: middle; }
.rc-table tbody tr:last-child td { border-bottom: none; }
.rc-right { text-align: right !important; white-space: nowrap; }
.rc-empty { padding: 40px 20px; text-align: center; color: var(--rc-sub); font-size: 0.9rem; }

.rc-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; background: rgba(127,127,127,0.12); }
.rc-status { padding: 3px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
.rc-status.open { background: rgba(16,185,129,0.14); color: #34d399; }
.rc-status.closed { background: rgba(127,127,127,0.16); color: var(--rc-sub); }

.rc-link { border: none; background: none; color: var(--rc-accent); font-size: 0.82rem; font-weight: 600; cursor: pointer; margin-right: 6px; }
.rc-link:hover { text-decoration: underline; }
.rc-icon-btn { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; border: none; border-radius: 8px; background: transparent; color: var(--rc-sub); cursor: pointer; }
.rc-icon-btn:hover { background: rgba(127,127,127,0.12); color: var(--rc-text); }
.rc-icon-btn.rc-danger:hover { background: rgba(239,68,68,0.12); color: #ef4444; }

.rc-filter { max-width: 280px; margin-bottom: 14px; }

.rc-board { display: grid; grid-template-columns: repeat(6, minmax(200px, 1fr)); gap: 12px; overflow-x: auto; padding-bottom: 8px; }
.rc-column { background: rgba(127,127,127,0.06); border: 1px solid var(--rc-line); border-radius: 12px; padding: 10px; min-height: 160px; }
.rc-column-head { display: flex; align-items: center; justify-content: space-between; padding: 2px 4px 10px; font-size: 0.82rem; font-weight: 700; }
.rc-count { font-size: 0.72rem; color: var(--rc-sub); background: rgba(127,127,127,0.16); padding: 2px 8px; border-radius: 10px; }
.rc-column-empty { padding: 18px 6px; text-align: center; color: var(--rc-sub); font-size: 0.78rem; }
.rc-cand { background: var(--rc-surface); border: 1px solid var(--rc-line); border-radius: 10px; padding: 10px; margin-bottom: 8px; }
.rc-cand-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; font-size: 0.86rem; }
.rc-cand-job { margin: 6px 0 8px; font-size: 0.74rem; font-weight: 600; color: var(--rc-accent); }

.rc-alert { display: flex; align-items: center; gap: 9px; padding: 10px 14px; margin-bottom: 14px; border-radius: 10px; font-size: 0.85rem; }
.rc-alert-error { background: rgba(239,68,68,0.12); color: #f87171; }
.rc-alert-success { background: rgba(16,185,129,0.12); color: #34d399; }

.rc-btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 14px; border: 1px solid transparent; border-radius: 9px; font-size: 0.85rem; font-weight: 600; cursor: pointer; }
.rc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rc-btn-primary { background: var(--rc-accent); color: #fff; }
.rc-btn-primary:not(:disabled):hover { opacity: 0.9; }
.rc-btn-ghost { background: transparent; color: var(--rc-text); border-color: var(--rc-line); }

.rc-overlay { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,0.55); }
.rc-modal { width: 100%; max-width: 520px; max-height: 90vh; display: flex; flex-direction: column; background: var(--bg-card, #fff); color: var(--text-primary, #111827); border: 1px solid var(--border, #e5e7eb); border-radius: 14px; box-shadow: 0 20px 50px rgba(0,0,0,0.35); }
.rc-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px; border-bottom: 1px solid var(--border, #e5e7eb); }
.rc-modal-body { padding: 18px; overflow-y: auto; }
.rc-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 18px; border-top: 1px solid var(--border, #e5e7eb); }

.rc-label { display: block; margin: 12px 0 6px; font-size: 0.78rem; font-weight: 600; color: var(--text-secondary, #6b7280); }
.rc-modal-body .rc-label:first-child { margin-top: 0; }
.rc-input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid var(--rc-line); border-radius: 9px; background: transparent; color: var(--rc-text); font-size: 0.9rem; font-family: inherit; }
.rc-input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.13); }
.rc-input.rc-small { padding: 6px 8px; font-size: 0.8rem; }
.rc-textarea { min-height: 90px; resize: vertical; }
.rc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.rc-field-error { margin-top: 5px; font-size: 0.75rem; color: #f87171; }

@media (max-width: 640px) { .rc-grid { grid-template-columns: 1fr; } }
`;