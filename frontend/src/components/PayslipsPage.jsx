
import React, { useState, useMemo } from 'react';
import {
    FileText,
    Download,
    CalendarDays,
    IndianRupee,
    Search,
    Eye,
} from 'lucide-react';

const PayslipsPage = ({
                          payslips = [],
                          onDownload,
                          loading = false,
                      }) => {
    const [selectedYear, setSelectedYear] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const payslipList = Array.isArray(payslips) ? payslips : [];

    const formatCurrency = (amount) => {
        const value = Number(amount);

        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(Number.isFinite(value) ? value : 0);
    };

    const getPayslipDate = (payslip) => {
        const year = Number(payslip?.year);
        const month = Number(payslip?.month);

        if (
            Number.isInteger(year) &&
            year > 0 &&
            Number.isInteger(month) &&
            month >= 1 &&
            month <= 12
        ) {
            return new Date(year, month - 1, 1);
        }

        const monthText = String(payslip?.month || '').trim();

        if (monthText && Number.isInteger(year) && year > 0) {
            const date = new Date(`${monthText} 1, ${year}`);

            if (!Number.isNaN(date.getTime())) {
                return date;
            }
        }

        return null;
    };

    const formatMonth = (month, year) => {
        if (!month) return year || '--';

        const numericMonth = Number(month);
        const numericYear = Number(year);

        if (
            Number.isInteger(numericMonth) &&
            numericMonth >= 1 &&
            numericMonth <= 12 &&
            Number.isInteger(numericYear) &&
            numericYear > 0
        ) {
            return new Date(numericYear, numericMonth - 1, 1)
                .toLocaleDateString('en-IN', {
                    month: 'long',
                    year: 'numeric',
                });
        }

        const date = new Date(`${month} 1, ${year}`);

        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric',
            });
        }

        return year ? `${month} ${year}` : String(month);
    };

    const sortedPayslips = useMemo(() => {
        return [...payslipList].sort((a, b) => {
            const dateA = getPayslipDate(a);
            const dateB = getPayslipDate(b);

            return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);
        });
    }, [payslipList]);

    const availableYears = useMemo(() => {
        const years = payslipList
            .map((item) => String(item?.year ?? '').trim())
            .filter((year) => /^\d{4}$/.test(year));

        return [...new Set(years)].sort(
            (a, b) => Number(b) - Number(a)
        );
    }, [payslipList]);

    const filteredPayslips = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return sortedPayslips.filter((payslip) => {
            const yearMatch =
                selectedYear === 'ALL' ||
                String(payslip?.year ?? '') === selectedYear;

            const monthText = String(
                payslip?.month ?? ''
            ).toLowerCase();

            const statusText = String(
                payslip?.status ?? ''
            ).toLowerCase();

            const searchMatch =
                !search ||
                monthText.includes(search) ||
                String(payslip?.year ?? '').includes(search) ||
                statusText.includes(search);

            return yearMatch && searchMatch;
        });
    }, [sortedPayslips, selectedYear, searchTerm]);

    const totalNetSalary = payslipList.reduce(
        (total, item) => {
            const salary = Number(item?.netSalary);
            return total + (Number.isFinite(salary) ? salary : 0);
        },
        0
    );

    const latestPayslip = sortedPayslips[0] || null;

    const totalPayslips = payslipList.length;

    const openPayslipUrl = (url) => {
        if (typeof url !== 'string' || !url.trim()) {
            return false;
        }

        try {
            const parsedUrl = new URL(url, window.location.origin);

            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                return false;
            }

            window.open(parsedUrl.href, '_blank', 'noopener,noreferrer');
            return true;
        } catch {
            return false;
        }
    };

    const handleDownload = (payslip) => {
        if (loading) return;

        if (typeof onDownload === 'function') {
            onDownload(payslip);
            return;
        }

        if (payslip?.downloadUrl) {
            openPayslipUrl(payslip.downloadUrl);
        }
    };

    const handleView = (payslip) => {
        if (payslip?.fileUrl && openPayslipUrl(payslip.fileUrl)) {
            return;
        }

        if (
            payslip?.downloadUrl &&
            openPayslipUrl(payslip.downloadUrl)
        ) {
            return;
        }

        handleDownload(payslip);
    };

    return (
        <>
            <style>{`
                .payslips-page {
                    width: 100%;
                    min-height: 100%;
                    padding: 28px;
                    background: var(--bg-main, #F1F5F9);
                    color: var(--text-primary, #0F172A);
                    font-family: var(--font-sans, Arial, sans-serif);
                }

                .payslips-page * {
                    box-sizing: border-box;
                }

                .payslips-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    flex-wrap: wrap;
                    margin-bottom: 28px;
                }

                .payslips-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin: 0;
                }

                .payslips-subtitle {
                    font-size: 14px;
                    color: var(--text-secondary, #64748B);
                    margin: 8px 0 0;
                }

                .payslips-stats {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 18px;
                    margin-bottom: 26px;
                }

                .payslips-stat-card {
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 16px;
                    padding: 22px;
                }

                .payslips-stat-icon {
                    width: 46px;
                    height: 46px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 13px;
                }

                .payslips-stat-label {
                    font-size: 13px;
                    font-weight: 600;
                    color: var(--text-secondary, #64748B);
                    margin: 15px 0 8px;
                }

                .payslips-stat-value {
                    font-size: 24px;
                    font-weight: 800;
                    margin: 0;
                }

                .payslips-panel {
                    background: var(--bg-card, white);
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 18px;
                    padding: 24px;
                }

                .payslips-panel-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                    margin-bottom: 22px;
                }

                .payslips-section-title {
                    font-size: 19px;
                    font-weight: 800;
                    margin: 0;
                }

                .payslips-section-subtitle {
                    font-size: 13px;
                    color: var(--text-secondary, #64748B);
                    margin: 7px 0 0;
                }

                .payslips-filters {
                    display: flex;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .payslips-search {
                    position: relative;
                    min-width: 220px;
                }

                .payslips-search-icon {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94A3B8;
                }

                .payslips-search-input {
                    width: 100%;
                    padding: 10px 12px 10px 38px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    border-radius: 10px;
                    background: var(--bg-card, white);
                    color: var(--text-primary, #0F172A);
                    font-size: 13px;
                }

                .payslips-year-select {
                    padding: 10px 12px;
                    border: 1px solid var(--border-color, #CBD5E1);
                    border-radius: 10px;
                    background: var(--bg-card, white);
                    color: var(--text-primary, #0F172A);
                    font-size: 13px;
                }

                .payslips-table-wrapper {
                    overflow-x: auto;
                }

                .payslips-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 750px;
                }

                .payslips-table th {
                    text-align: left;
                    padding: 14px;
                    font-size: 12px;
                    font-weight: 700;
                    color: var(--text-secondary, #64748B);
                    background: var(--bg-input, #F8FAFC);
                    border-bottom: 1px solid var(--border-color, #E2E8F0);
                }

                .payslips-table td {
                    padding: 15px 14px;
                    font-size: 13px;
                    border-bottom: 1px solid var(--border-color, #E2E8F0);
                }

                .payslips-month-cell {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .payslips-month-icon {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(79,70,229,0.10);
                    color: #4F46E5;
                    border-radius: 11px;
                    flex-shrink: 0;
                }

                .payslips-month-name {
                    font-size: 13px;
                    font-weight: 800;
                    margin: 0;
                }

                .payslips-month-description {
                    font-size: 11px;
                    color: var(--text-secondary, #64748B);
                    margin: 5px 0 0;
                }

                .payslips-net-salary {
                    font-weight: 800;
                    color: #059669;
                }

                .payslips-status {
                    display: inline-flex;
                    align-items: center;
                    padding: 7px 10px;
                    border-radius: 999px;
                    background: rgba(5,150,105,0.10);
                    color: #059669;
                    font-size: 11px;
                    font-weight: 800;
                }

                .payslips-actions {
                    display: flex;
                    gap: 8px;
                }

                .payslips-action-button {
                    width: 36px;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid var(--border-color, #E2E8F0);
                    border-radius: 9px;
                    background: var(--bg-card, white);
                    color: var(--text-secondary, #64748B);
                    cursor: pointer;
                    transition: 0.2s;
                }

                .payslips-action-button:hover:not(:disabled) {
                    color: #4F46E5;
                    border-color: #A5B4FC;
                    background: rgba(79,70,229,0.06);
                }

                .payslips-action-button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .payslips-empty {
                    text-align: center;
                    padding: 50px 20px;
                    color: var(--text-secondary, #64748B);
                }

                .payslips-empty-icon {
                    opacity: 0.45;
                    margin-bottom: 12px;
                }

                @media (max-width: 850px) {
                    .payslips-stats {
                        grid-template-columns: 1fr;
                    }
                }

                @media (max-width: 600px) {
                    .payslips-page {
                        padding: 18px;
                    }

                    .payslips-title {
                        font-size: 23px;
                    }

                    .payslips-panel {
                        padding: 18px;
                    }

                    .payslips-filters {
                        width: 100%;
                    }

                    .payslips-search {
                        width: 100%;
                    }

                    .payslips-year-select {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="payslips-page">
                <div className="payslips-header">
                    <div>
                        <h1 className="payslips-title">
                            My Payslips
                        </h1>

                        <p className="payslips-subtitle">
                            View and download your salary statements.
                        </p>
                    </div>
                </div>

                <div className="payslips-stats">
                    <div className="payslips-stat-card">
                        <div
                            className="payslips-stat-icon"
                            style={{
                                color: '#4F46E5',
                                background: 'rgba(79,70,229,0.10)',
                            }}
                        >
                            <FileText size={22} />
                        </div>

                        <p className="payslips-stat-label">
                            Total Payslips
                        </p>

                        <h3 className="payslips-stat-value">
                            {totalPayslips}
                        </h3>
                    </div>

                    <div className="payslips-stat-card">
                        <div
                            className="payslips-stat-icon"
                            style={{
                                color: '#059669',
                                background: 'rgba(5,150,105,0.10)',
                            }}
                        >
                            <IndianRupee size={22} />
                        </div>

                        <p className="payslips-stat-label">
                            Total Net Salary
                        </p>

                        <h3 className="payslips-stat-value">
                            {formatCurrency(totalNetSalary)}
                        </h3>
                    </div>

                    <div className="payslips-stat-card">
                        <div
                            className="payslips-stat-icon"
                            style={{
                                color: '#0891B2',
                                background: 'rgba(8,145,178,0.10)',
                            }}
                        >
                            <CalendarDays size={22} />
                        </div>

                        <p className="payslips-stat-label">
                            Latest Payslip
                        </p>

                        <h3 className="payslips-stat-value">
                            {latestPayslip
                                ? formatMonth(
                                    latestPayslip.month,
                                    latestPayslip.year
                                )
                                : '--'}
                        </h3>
                    </div>
                </div>

                <section className="payslips-panel">
                    <div className="payslips-panel-header">
                        <div>
                            <h2 className="payslips-section-title">
                                Salary Statements
                            </h2>

                            <p className="payslips-section-subtitle">
                                Your monthly salary records.
                            </p>
                        </div>

                        <div className="payslips-filters">
                            <div className="payslips-search">
                                <Search
                                    size={17}
                                    className="payslips-search-icon"
                                />

                                <input
                                    type="text"
                                    className="payslips-search-input"
                                    placeholder="Search month..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                />
                            </div>

                            <select
                                className="payslips-year-select"
                                value={selectedYear}
                                onChange={(e) =>
                                    setSelectedYear(e.target.value)
                                }
                            >
                                <option value="ALL">All Years</option>

                                {availableYears.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="payslips-table-wrapper">
                        <table className="payslips-table">
                            <thead>
                            <tr>
                                <th>Month</th>
                                <th>Gross Salary</th>
                                <th>Deductions</th>
                                <th>Net Salary</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredPayslips.length > 0 ? (
                                filteredPayslips.map((payslip, index) => (
                                    <tr key={payslip.id ?? index}>
                                        <td>
                                            <div className="payslips-month-cell">
                                                <div className="payslips-month-icon">
                                                    <FileText size={19} />
                                                </div>

                                                <div>
                                                    <p className="payslips-month-name">
                                                        {formatMonth(
                                                            payslip.month,
                                                            payslip.year
                                                        )}
                                                    </p>

                                                    <p className="payslips-month-description">
                                                        Salary statement
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {formatCurrency(
                                                payslip.grossSalary
                                            )}
                                        </td>

                                        <td>
                                            {formatCurrency(
                                                payslip.deductions
                                            )}
                                        </td>

                                        <td className="payslips-net-salary">
                                            {formatCurrency(
                                                payslip.netSalary
                                            )}
                                        </td>

                                        <td>
                                                <span className="payslips-status">
                                                    {payslip.status || 'Generated'}
                                                </span>
                                        </td>

                                        <td>
                                            <div className="payslips-actions">
                                                <button
                                                    type="button"
                                                    className="payslips-action-button"
                                                    title="View Payslip"
                                                    aria-label="View payslip"
                                                    onClick={() =>
                                                        handleView(payslip)
                                                    }
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="payslips-action-button"
                                                    title="Download Payslip"
                                                    aria-label="Download payslip"
                                                    onClick={() =>
                                                        handleDownload(payslip)
                                                    }
                                                    disabled={loading}
                                                >
                                                    <Download size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6">
                                        <div className="payslips-empty">
                                            <FileText
                                                size={40}
                                                className="payslips-empty-icon"
                                            />

                                            <p>
                                                {loading
                                                    ? 'Loading payslips...'
                                                    : 'No payslips available.'}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
};

export default PayslipsPage;
