import { useState, useEffect } from 'react'
import { DB_API, ENDPOINTS } from '../../utils/api'
import { REPORT_GENERAL_GUIDANCE, REPORT_GUIDANCE } from '../../utils/reports'
import Button from '../ui/Button'
import Select from '../ui/Select'

// Admin → Reports detail panel. Shows what was reported, what to do about
// it (utils/reports.js guidance), and the actions an admin can take right
// here: re-rate or hide/show the book (books/admin/books/update/), email the
// author, and close the report (books/admin/reports/update/).
export default function BookReportDetail({ report, contentRatings, accessToken, onReportUpdated, onClose }) {
    const [adminNotes, setAdminNotes] = useState(report.admin_notes || '')
    const [ratingId, setRatingId] = useState(report.book.content_rating?.id || '')
    const [book, setBook] = useState(report.book)
    const [isWorking, setIsWorking] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)

    useEffect(() => {
        setAdminNotes(report.admin_notes || '')
        setRatingId(report.book.content_rating?.id || '')
        setBook(report.book)
        setError(null)
        setSuccess(null)
    }, [report.id])

    const guidance = REPORT_GUIDANCE[report.reason] || REPORT_GUIDANCE.other
    const author = report.author

    const send = async (endpoint, body) => {
        const res = await fetch(`${DB_API}${endpoint}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        })
        const data = await res.json().catch(() => ({}))
        return { res, data }
    }

    // Book actions -- re-rate, hide, show. Same endpoint as the Books page.
    const updateBook = async (changes, confirmText, successText) => {
        if (confirmText && !window.confirm(confirmText)) return
        setIsWorking(true)
        setError(null)
        setSuccess(null)
        try {
            const { res, data } = await send(ENDPOINTS.adminBookUpdate, { book_id: book.id, ...changes })
            if (res.ok) {
                const updated = data.book
                setBook({
                    ...book,
                    is_visible: updated.is_visible,
                    hidden_reason: updated.hidden_reason,
                    content_rating: updated.content_rating,
                })
                setSuccess(successText)
            } else {
                setError(data.error || 'Could not update the book.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsWorking(false)
        }
    }

    const handleRerate = () => {
        const rating = contentRatings.find(r => String(r.id) === String(ratingId))
        if (!rating || rating.id === book.content_rating?.id) return
        const iosNote = ['E', 'X'].includes(rating.code)
            ? ' It will no longer appear in the iPhone app\'s library (readers who own it keep it).'
            : ''
        updateBook(
            { content_rating_id: rating.id },
            `Change "${book.title}" to ${rating.code} — ${rating.name}?${iosNote}`,
            `Re-rated to ${rating.code} — ${rating.name}.`
        )
    }

    // Close or reopen the report, saving the admin notes with it.
    const updateReport = async (status, successText) => {
        if (status !== 'open' && !adminNotes.trim()) {
            setError('Add a note about what you decided before closing the report.')
            return
        }
        setIsWorking(true)
        setError(null)
        setSuccess(null)
        try {
            const { res, data } = await send(ENDPOINTS.adminBookReportUpdate, {
                report_id: report.id,
                status,
                admin_notes: adminNotes,
            })
            if (res.ok) {
                setSuccess(successText)
                onReportUpdated(data.report)
            } else {
                setError(data.error || 'Could not update the report.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsWorking(false)
        }
    }

    const isOpen = report.status === 'open'
    const authorEmailSubject = encodeURIComponent(`About your book "${book.title}" on Novel eShelf`)

    return (
        <div className='request-detail-inner'>
            <Button variant='secondary' size='sm' onClick={onClose}>✕ Close</Button>

            <h2 className='request-detail-title'>{book.title}</h2>
            <p className='request-detail-date'>
                Reported {new Date(report.created_at).toLocaleString()} · {report.status_label}
            </p>

            {/* What was reported */}
            <div className='request-detail-section'>
                <h3>Report</h3>
                <p className='request-detail-text'><strong>Reason:</strong> {report.reason_label}</p>
                <p className='request-detail-text'><strong>Reader's note:</strong> {report.note || '(none)'}</p>
                <p className='request-detail-text'><strong>Reported by:</strong> {report.reporter_email} <span className='admin-subtext'>Admin only — never share with the author.</span></p>
                <p className='request-detail-text'>
                    <strong>Open reports on this book:</strong> {report.open_reports_on_book}
                    {' · '}
                    <strong>Readers who blocked this author:</strong> {report.author_blocked_by_count}
                </p>
            </div>

            {/* What to do */}
            <div className='request-detail-section report-guidance'>
                <h3>What to do</h3>
                <p className='request-detail-text'>{guidance.summary}</p>
                <ol className='report-guidance-steps'>
                    {guidance.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
                <details className='report-guidance-general'>
                    <summary>Rules for every report</summary>
                    <ul>
                        {REPORT_GENERAL_GUIDANCE.map((rule) => <li key={rule}>{rule}</li>)}
                    </ul>
                </details>
            </div>

            {/* Book actions */}
            <div className='request-detail-section'>
                <h3>Book</h3>
                <p className='request-detail-text'>
                    <strong>Rating:</strong> {book.content_rating ? `${book.content_rating.code} — ${book.content_rating.name}` : 'None'}
                    {' · '}
                    <strong>Visibility:</strong> {book.is_visible ? 'Visible' : book.hidden_reason === 'author_left' ? 'Hidden (author left)' : 'Hidden'}
                </p>
                {book.is_visible && (
                    <a className='request-detail-link' href={`/library/book/${book.id}`} target='_blank' rel='noopener noreferrer'>
                        Open the book's page ↗
                    </a>
                )}

                <div className='report-rerate'>
                    <Select
                        variant='status'
                        className='bff-select'
                        aria-label='Content rating'
                        value={ratingId}
                        onChange={(e) => setRatingId(e.target.value)}
                    >
                        {contentRatings.map(r => (
                            <option key={r.id} value={r.id}>{r.code} — {r.name}</option>
                        ))}
                    </Select>
                    <Button
                        variant='secondary'
                        size='sm'
                        disabled={isWorking || String(ratingId) === String(book.content_rating?.id || '')}
                        onClick={handleRerate}
                    >
                        Change rating
                    </Button>
                </div>

                <div className='book-approval-actions'>
                    {book.is_visible ? (
                        <Button
                            variant='secondary'
                            size='sm'
                            disabled={isWorking}
                            onClick={() => updateBook(
                                { is_visible: false },
                                `Hide "${book.title}"? New readers won't find it and no new chapters can be unlocked. Readers who own it keep what they've unlocked.`,
                                'Book hidden.'
                            )}
                        >
                            Hide book
                        </Button>
                    ) : (
                        <Button
                            variant='secondary'
                            size='sm'
                            disabled={isWorking}
                            onClick={() => updateBook({ is_visible: true }, `Show "${book.title}" again?`, 'Book visible again.')}
                        >
                            Show book
                        </Button>
                    )}
                </div>
            </div>

            {/* Author */}
            {author && (
                <div className='request-detail-section'>
                    <h3>Author</h3>
                    <p className='request-detail-text'>
                        {author.pen_name || author.author_username} ({author.author_type === 'paid' ? 'paid' : 'free'} author
                        {author.is_active ? '' : ', inactive'})
                    </p>
                    <a
                        className='request-detail-link'
                        href={`mailto:${author.email}?subject=${authorEmailSubject}`}
                    >
                        Email the author ({author.email})
                    </a>
                    <p className='admin-subtext'>
                        To deactivate an author, find them in User Management.
                    </p>
                </div>
            )}

            {/* Close the report */}
            <div className='request-approve-section'>
                <h3>{isOpen ? 'Close this report' : 'Report closed'}</h3>
                <textarea
                    className='bff-input'
                    rows={3}
                    placeholder='What did you check and decide? (required to close)'
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                />
                {error && <p className='form-error'>{error}</p>}
                {success && <p className='form-success'>{success}</p>}
                <div className='book-approval-actions'>
                    {isOpen ? (
                        <>
                            <Button
                                variant='primary'
                                size='sm'
                                disabled={isWorking}
                                onClick={() => updateReport('reviewed', 'Report closed as reviewed.')}
                            >
                                Reviewed — action taken
                            </Button>
                            <Button
                                variant='secondary'
                                size='sm'
                                disabled={isWorking}
                                onClick={() => updateReport('dismissed', 'Report dismissed.')}
                            >
                                Dismiss — no action needed
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant='secondary'
                                size='sm'
                                disabled={isWorking}
                                onClick={() => updateReport(report.status, 'Notes saved.')}
                            >
                                Save notes
                            </Button>
                            <Button
                                variant='secondary'
                                size='sm'
                                disabled={isWorking}
                                onClick={() => updateReport('open', 'Report reopened.')}
                            >
                                Reopen
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
