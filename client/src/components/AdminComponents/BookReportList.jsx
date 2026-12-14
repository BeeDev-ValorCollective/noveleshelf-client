import Button from '../ui/Button'
import Select from '../ui/Select'
import AdminListControls from './AdminListControls'
import AdminSearchBar from './AdminSearchBar'
import { REPORT_SORT_OPTIONS } from '../../utils/adminList'
import { REPORT_REASON_OPTIONS, REPORT_STATUS_OPTIONS } from '../../utils/reports'

// Admin → Reports list. Same layout as the Books page (BookApprovalList).
export default function BookReportList({ reports, selectedReport, onSelect, page, totalPages, onPageChange, statusFilter, onStatusFilter, reasonFilter, onReasonFilter, order, onOrder, pageSize, onPageSize, search = '', onSearch }) {
    return (
        <div className='admin-list'>
            <div className='admin-filters'>
                <AdminSearchBar
                    value={search}
                    onChange={onSearch}
                    placeholder='Search book, author or reporter email...'
                />
                <Select
                    variant='status'
                    className='bff-select'
                    aria-label='Status'
                    value={statusFilter}
                    onChange={(e) => { onStatusFilter(e.target.value); onPageChange(1) }}
                >
                    <option value=''>All statuses</option>
                    {REPORT_STATUS_OPTIONS.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </Select>
                <Select
                    variant='status'
                    className='bff-select'
                    aria-label='Reason'
                    value={reasonFilter}
                    onChange={(e) => { onReasonFilter(e.target.value); onPageChange(1) }}
                >
                    <option value=''>All reasons</option>
                    {REPORT_REASON_OPTIONS.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </Select>
                <AdminListControls
                    sortOptions={REPORT_SORT_OPTIONS}
                    order={order}
                    onOrder={onOrder}
                    pageSize={pageSize}
                    onPageSize={onPageSize}
                    onPageChange={onPageChange}
                />
            </div>

            {reports.length === 0 && (
                <p className='section-note'>No reports found.</p>
            )}

            {reports.length > 0 && (
                <div className='table-responsive'>
                    <table className='pending-table'>
                        <thead>
                            <tr>
                                <th>Book</th>
                                <th>Reason</th>
                                <th>Reported</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.map((report) => (
                                <tr
                                    key={report.id}
                                    onClick={() => onSelect(report)}
                                    className={`admin-list-row ${selectedReport?.id === report.id ? 'active' : ''}`}
                                >
                                    <td>
                                        {report.book.title}
                                        {report.open_reports_on_book > 1 && report.status === 'open' && (
                                            <span className='pending-item-badge'>{report.open_reports_on_book} open</span>
                                        )}
                                        <span className='admin-subtext'>
                                            {report.author?.pen_name || report.author?.author_username || '—'}
                                        </span>
                                    </td>
                                    <td>{report.reason_label}</td>
                                    <td>{new Date(report.created_at).toLocaleDateString()}</td>
                                    <td>{report.status_label}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className='admin-pagination'>
                    <Button
                        variant='secondary'
                        size='md'
                        onClick={() => onPageChange(page - 1)}
                        disabled={page === 1}
                    >
                        ← Prev
                    </Button>
                    <span>Page {page} of {totalPages}</span>
                    <Button
                        variant='secondary'
                        size='md'
                        onClick={() => onPageChange(page + 1)}
                        disabled={page === totalPages}
                    >
                        Next →
                    </Button>
                </div>
            )}
        </div>
    )
}
