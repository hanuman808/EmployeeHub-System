
import React, { useState, useEffect } from 'react';

import {
    User,
    Calendar,
    Users,
    Save,
    ArrowLeft,
} from 'lucide-react';

const getInitialFormData = (user = {}) => {
    const gender = String(user?.gender || '').toUpperCase();

    return {
        name: user?.name || user?.fullName || '',
        age: user?.age ?? '',
        gender: ['MALE', 'FEMALE', 'OTHER'].includes(gender)
            ? gender
            : '',
    };
};

const EditProfilePage = ({
                             user = {},
                             onSave,
                             onCancel,
                             loading = false,
                         }) => {
    const [formData, setFormData] = useState(() =>
        getInitialFormData(user)
    );

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Update form when the user's editable details change.
    useEffect(() => {
        setFormData(getInitialFormData(user));
    }, [user?.name, user?.fullName, user?.age, user?.gender]);

    const isLoading = loading || submitting;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError('');
        setSuccess('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isLoading) return;

        setError('');
        setSuccess('');

        const name = formData.name.trim();
        const ageValue = String(formData.age).trim();
        const gender = formData.gender;

        if (!name) {
            setError('Full name is required.');
            return;
        }

        if (name.length > 100) {
            setError('Full name must be at most 100 characters.');
            return;
        }

        if (ageValue === '') {
            setError('Age is required.');
            return;
        }

        const age = Number(ageValue);

        if (
            !Number.isInteger(age) ||
            age < 18 ||
            age > 65
        ) {
            setError('Age must be a whole number between 18 and 65.');
            return;
        }

        if (!['MALE', 'FEMALE', 'OTHER'].includes(gender)) {
            setError('Please select a valid gender.');
            return;
        }

        if (typeof onSave !== 'function') {
            setError('Profile update is currently unavailable.');
            return;
        }

        const updatedProfile = {
            name,
            age,
            gender,
        };

        setSubmitting(true);

        try {
            await onSave(updatedProfile);

            setSuccess('Profile updated successfully.');
        } catch (err) {
            console.error('Profile update failed:', err);

            setError(
                err?.message ||
                'Failed to update profile. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (isLoading) return;

        if (typeof onCancel === 'function') {
            onCancel();
        }
    };

    const fields = [
        {
            label: 'Full Name',
            name: 'name',
            icon: User,
            type: 'text',
            placeholder: 'Enter your full name',
            maxLength: 100,
            required: true,
        },
        {
            label: 'Age',
            name: 'age',
            icon: Calendar,
            type: 'number',
            placeholder: 'Enter your age',
            required: true,
        },
    ];

    return (
        <>
            <style>{`
                .edit-profile-page {
                    width: 100%;
                    min-height: 100%;
                    padding: 28px;
                    background: var(--bg-main, #F1F5F9);
                    color: var(--text-primary, #0F172A);
                    font-family: var(--font-sans, Arial, sans-serif);
                }

                .edit-profile-page * {
                    box-sizing: border-box;
                }

                .edit-profile-header {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 28px;
                }

                .edit-profile-back-button {
                    width: 44px;
                    height: 44px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid var(--border-color, #E2E8F0);
                    background: var(--bg-card, white);
                    color: var(--text-primary, #334155);
                    border-radius: 11px;
                    cursor: pointer;
                    flex-shrink: 0;
                }

                .edit-profile-back-button:hover {
                    color: #4F46E5;
                    border-color: #A5B4FC;
                }

                .edit-profile-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin: 0;
                }

                .edit-profile-subtitle {
                    font-size: 14px;
                    color: var(--text-secondary, #64748B);
                    margin: 7px 0 0;
                }

                .edit-profile-card {
                    max-width: 900px;
                    margin: 0 auto;
                    padding: 28px;
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 18px;
                }

                .edit-profile-section-header {
                    margin-bottom: 24px;
                }

                .edit-profile-section-title {
                    font-size: 19px;
                    font-weight: 800;
                    margin: 0;
                }

                .edit-profile-section-description {
                    font-size: 13px;
                    color: var(--text-secondary, #64748B);
                    margin: 7px 0 0;
                }

                .edit-profile-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 20px;
                }

                .edit-profile-field {
                    display: flex;
                    flex-direction: column;
                    gap: 9px;
                }

                .edit-profile-label {
                    font-size: 13px;
                    font-weight: 700;
                    color: var(--text-primary, #334155);
                }

                .edit-profile-input-wrapper {
                    position: relative;
                }

                .edit-profile-input-icon {
                    position: absolute;
                    left: 13px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94A3B8;
                    pointer-events: none;
                }

                .edit-profile-input,
                .edit-profile-select {
                    width: 100%;
                    padding: 12px 14px 12px 42px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    border-radius: 10px;
                    background: var(--bg-card, white);
                    color: var(--text-primary, #0F172A);
                    font-size: 14px;
                    outline: none;
                    transition: 0.2s;
                }

                .edit-profile-input:focus,
                .edit-profile-select:focus {
                    border-color: #6366F1;
                    box-shadow: 0 0 0 3px rgba(99,102,241,0.10);
                }

                .edit-profile-select {
                    cursor: pointer;
                }

                .edit-profile-message {
                    padding: 13px 15px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    font-size: 13px;
                }

                .edit-profile-message.error {
                    color: #B91C1C;
                    background: rgba(220,38,38,0.08);
                    border: 1px solid rgba(220,38,38,0.15);
                }

                .edit-profile-message.success {
                    color: #047857;
                    background: rgba(5,150,105,0.10);
                    border: 1px solid rgba(5,150,105,0.15);
                }

                .edit-profile-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-top: 28px;
                    padding-top: 22px;
                    border-top: 1px solid var(--border-color, #E2E8F0);
                }

                .edit-profile-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 12px 18px;
                    border-radius: 10px;
                    font-size: 13px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .edit-profile-cancel {
                    border: 1px solid var(--border-color, #CBD5E1);
                    background: var(--bg-card, white);
                    color: var(--text-primary, #334155);
                }

                .edit-profile-save {
                    border: none;
                    background: #4F46E5;
                    color: white;
                }

                .edit-profile-save:hover {
                    background: #4338CA;
                }

                .edit-profile-button:disabled,
                .edit-profile-input:disabled,
                .edit-profile-select:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                @media (max-width: 600px) {
                    .edit-profile-page {
                        padding: 18px;
                    }

                    .edit-profile-title {
                        font-size: 23px;
                    }

                    .edit-profile-card {
                        padding: 18px;
                    }

                    .edit-profile-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>

            <div className="edit-profile-page">

                {/* Header */}
                <div className="edit-profile-header">
                    <button
                        type="button"
                        className="edit-profile-back-button"
                        onClick={handleCancel}
                        disabled={isLoading}
                        title="Back"
                        aria-label="Go back"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div>
                        <h1 className="edit-profile-title">
                            Edit Profile
                        </h1>

                        <p className="edit-profile-subtitle">
                            Update your personal information.
                        </p>
                    </div>
                </div>

                <div className="edit-profile-card">

                    <div className="edit-profile-section-header">
                        <h2 className="edit-profile-section-title">
                            Personal Details
                        </h2>

                        <p className="edit-profile-section-description">
                            Update your name, age, and gender.
                        </p>
                    </div>

                    {error && (
                        <div
                            className="edit-profile-message error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {success && (
                        <div
                            className="edit-profile-message success"
                            role="status"
                        >
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="edit-profile-grid">

                            {/* Name and Age */}
                            {fields.map((field) => {
                                const Icon = field.icon;

                                return (
                                    <div
                                        className="edit-profile-field"
                                        key={field.name}
                                    >
                                        <label
                                            className="edit-profile-label"
                                            htmlFor={field.name}
                                        >
                                            {field.label} *
                                        </label>

                                        <div className="edit-profile-input-wrapper">
                                            <Icon
                                                size={18}
                                                className="edit-profile-input-icon"
                                            />

                                            <input
                                                id={field.name}
                                                name={field.name}
                                                type={field.type}
                                                className="edit-profile-input"
                                                placeholder={field.placeholder}
                                                maxLength={field.maxLength}
                                                min={
                                                    field.name === 'age'
                                                        ? 18
                                                        : undefined
                                                }
                                                max={
                                                    field.name === 'age'
                                                        ? 65
                                                        : undefined
                                                }
                                                step={
                                                    field.name === 'age'
                                                        ? 1
                                                        : undefined
                                                }
                                                value={formData[field.name]}
                                                onChange={handleChange}
                                                disabled={isLoading}
                                                required
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Gender */}
                            <div className="edit-profile-field">
                                <label
                                    className="edit-profile-label"
                                    htmlFor="gender"
                                >
                                    Gender *
                                </label>

                                <div className="edit-profile-input-wrapper">
                                    <Users
                                        size={18}
                                        className="edit-profile-input-icon"
                                    />

                                    <select
                                        id="gender"
                                        name="gender"
                                        className="edit-profile-select"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        disabled={isLoading}
                                        required
                                    >
                                        <option value="">
                                            Select Gender
                                        </option>

                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                            </div>

                        </div>

                        {/* Actions */}
                        <div className="edit-profile-actions">
                            <button
                                type="button"
                                className="edit-profile-button edit-profile-cancel"
                                onClick={handleCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="edit-profile-button edit-profile-save"
                                disabled={isLoading}
                            >
                                <Save size={17} />

                                {isLoading
                                    ? 'Saving...'
                                    : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default EditProfilePage;
