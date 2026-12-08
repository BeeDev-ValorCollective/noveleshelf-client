import { BOOK_STATUS_LABELS } from '../../utils/constants'
import { resolveApiAuthorDisplay } from '../../utils/display'
import Button from '../ui/Button'
import Select from '../ui/Select'
import AdminListControls from './AdminListControls'
import AdminSearchBar from './AdminSearchBar'
import { BOOK_SORT_OPTIONS } from '../../utils/adminList'

const STATUS_OPTIONS = [
    'pending_approval',
    'approved',
    'changes_requested',
    'rejected',
    'draft',
]

// Values map to is_visible on books/admin/books/.
const VISIBILITY_OPTIONS = [
    { value: '', label: 'Any visibility' },
    { value: 'visible', label: 'Visible' },
    { value: 'hidden', label: 'Hidden' },
]

export default function BookApprovalList({ books, selectedBook, onSelect, page, totalPages, onPageChange, statusFilter, onStatusFilter, order, onOrder, pageSize, onPageSize, search = '', onSearch, visibilityFilter = '', onVisibilityFilter }) {
    return (
        <div className='admin-list'>
            <div className='admin-filters'>
                <AdminSearchBar
                    value={search}
                    onChange={onSearch}
                    placeholder='Search title or author...'
                />
                <Select
                    variant='status'
                    value={statusFilter}
                    onChange={(e) => { onStatusFilter(e.target.value); onPageChange(1) }}
                    className='bff-select'
                >
                    <option value=''>All statuses</option>
                    {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{BOOK_STATUS_LABELS[s] || s}</option>
                    ))}

                </Select>
                <Select
                    variant='status'
                    className='bff-select'
                    aria-label='Visibility'
                    value={visibilityFilter}
                    onChange={(e) => { onVisibilityFilter(e.target.value); onPageChange(1) }}
                >
                    {VISIBILITY_OPTIONS.map(v => (
                        <option key={v.value} value={v.value}>{v.label}</option>
                    ))}
                </Select>
                <AdminListControls
                    sortOptions={BOOK_SORT_OPTIONS}
                    order={order}
                    onOrder={onOrder}
                    pageSize={pageSize}
                    onPageSize={onPageSize}
                    onPageChange={onPageChange}
                />
            </div>

            {books.length === 0 && (
                <p className='section-note'>No books found.</p>
            )}

            {books.length > 0 && (
                <div className='table-responsive'>
                    <table className='pending-table'>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Visibility</th>
                                <th>Submitted</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.map((book) => {
                                const { name, identifier } = resolveApiAuthorDisplay(book.author)
                                return (
                                    <tr
                                        key={book.id}
                                        onClick={() => onSelect(book)}
                                        className={`admin-list-row ${selectedBook?.id === book.id ? 'active' : ''}`}
                                    >
                                        <td>
                                            {book.title}
                                            {book.has_pending_changes && (
                                                <span className='pending-item-badge'>Has changes</span>
                                            )}
                                            {book.is_featured && (
                                                <span className='pending-item-badge'>Featured</span>
                                            )}
                                        </td>
                                        <td>
                                            <span>{name}</span>
                                            <span className='admin-subtext'>{identifier}</span>
                                        </td>
                                        <td>
                                            {book.is_visible
                                                ? 'Visible'
                                                : book.hidden_reason === 'author_left'
                                                    ? 'Hidden · author left'
                                                    : 'Hidden'}
                                        </td>
                                        <td>{book.submitted_at ? new Date(book.submitted_at).toLocaleDateString() : '—'}</td>
                                        <td>
                                            <span className={`project-status ${book.status}`}>
                                                {BOOK_STATUS_LABELS[book.status] || book.status}
                                            </span>
                                        </td>
                                    </tr>
                                )
                            })}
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