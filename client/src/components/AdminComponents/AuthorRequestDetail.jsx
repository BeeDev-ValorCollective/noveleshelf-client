import { useState, useEffect } from 'react'
import { DB_API, ENDPOINTS } from '../../utils/api'
import { REQUEST_STATUS_LABELS, REQUEST_TYPE_LABELS } from '../../utils/constants'
import Button from '../ui/Button'
import Select from '../ui/Select'

const STATUS_OPTIONS = ['pending', 'in_progress', 'not_at_this_time', 'cleared']
// Leave/delete requests: "Not At This Time" doesn't fit (you can't refuse
// someone leaving), and In Progress means wrapping up their business.
const EXIT_STATUS_OPTIONS = ['pending', 'in_progress', 'cleared']
const EXIT_REQUEST_TYPES = ['leave_platform', 'delete_account']

const AUTHOR_TYPE_LABELS = {
    paid: 'Paid author profile',
    free: 'Free author profile',
    both: 'Paid and free author profiles',
}

// What the approve button does, per request type (server:
// approve_author_request in userApp/views/admin_views.py).
const APPROVE_COPY = {
    leave_platform: {
        title: 'Complete: Remove author role',
        button: 'Remove author role',
        note: "Takes their author profile offline, hides their books from new readers, and removes their author access. They keep their reader account, and readers keep chapters they've already bought.",
    },
    rejoin_platform: {
        title: 'Complete: Restore author role',
        button: 'Restore author role',
        note: 'Switches their author profile back on. Books hidden because they left are shown again; books hidden by an admin stay hidden.',
    },
    delete_account: {
        title: 'Complete: Delete account',
        button: 'Delete account',
        note: 'Only do this once their author business is wrapped up. Permanently removes their personal data and emails them a confirmation. Their books are hidden from new readers; readers who already have them keep the chapters they unlocked.',
        confirm: 'Permanently delete this account? Make sure their author business is wrapped up. This cannot be undone.',
    },
}

export default function AuthorRequestDetail({ request, accessToken, onUpdated, onApproved, onClose }) {
    const [formData, setFormData] = useState({
        status: request.status,
        admin_notes: request.admin_notes || '',
        reader_notes: request.reader_notes || '',
        contact_attempted: request.contact_attempted || false,
    })
    const [approveData, setApproveData] = useState({
        first_name: '',
        last_name: '',
    })
    const [isUpdating, setIsUpdating] = useState(false)
    const [isApproving, setIsApproving] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)

    useEffect(() => {
        setFormData({
            status: request.status,
            admin_notes: request.admin_notes || '',
            reader_notes: request.reader_notes || '',
            contact_attempted: request.contact_attempted || false,
        })
        setApproveData({ first_name: '', last_name: '' })
        setError(null)
        setSuccess(null)
    }, [request.id])

    const handleUpdate = async () => {
        setIsUpdating(true)
        setError(null)
        setSuccess(null)
        try {
            const res = await fetch(`${DB_API}${ENDPOINTS.adminAuthorReqUpdate}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    request_id: request.id,
                    status: formData.status,
                    admin_notes: formData.admin_notes || undefined,
                    reader_notes: formData.reader_notes || undefined,
                    contact_attempted: formData.contact_attempted,
                }),
            })
            const data = await res.json()
            if (res.ok) {
                setSuccess('Request updated successfully.')
                onUpdated(data.request)
            } else {
                setError(data.error || 'Could not update request.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsUpdating(false)
        }
    }

    const handleApprove = async () => {
        if (request.request_type === 'new_author' && (!approveData.first_name || !approveData.last_name)) {
            setError('First name and last name are required to approve a new author request.')
            return
        }
        const confirmText = APPROVE_COPY[request.request_type]?.confirm
        if (confirmText && !window.confirm(confirmText)) return
        setIsApproving(true)
        setError(null)
        setSuccess(null)
        try {
            const res = await fetch(`${DB_API}${ENDPOINTS.adminAuthorReqApprove}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    request_id: request.id,
                    ...(request.request_type === 'new_author' && {
                        first_name: approveData.first_name,
                        last_name: approveData.last_name,
                    }),
                }),
            })
            const data = await res.json()
            if (res.ok) {
                setSuccess('Request approved successfully.')
                onApproved(data.request)
            } else {
                setError(data.error || 'Could not approve request.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsApproving(false)
        }
    }

    const isApproved = request.status === 'approved'
    const isExitRequest = EXIT_REQUEST_TYPES.includes(request.request_type)
    const statusOptions = isExitRequest ? EXIT_STATUS_OPTIONS : STATUS_OPTIONS
    const approveCopy = APPROVE_COPY[request.request_type]

    return (
        <div className='request-detail'>
            <Button
                variant='secondary'
                size='sm'
                onClick={onClose}
            >
                ✕ Close
            </Button>

            <h2 className='request-detail-title'>
                {REQUEST_TYPE_LABELS[request.request_type] || request.request_type} — {request.user?.email || `User #${request.user?.id}`}
            </h2>
            <p className='request-detail-date'>
                Submitted {new Date(request.created_at).toLocaleDateString()}
            </p>

            {request.author_type && (
                <div className='request-detail-section'>
                    <label className='bff-label'>
                        {request.request_type === 'rejoin_platform' ? 'Rejoining as' : 'Leaving'}
                    </label>
                    <p className='request-detail-text'>{AUTHOR_TYPE_LABELS[request.author_type] || request.author_type}</p>
                </div>
            )}

            {request.bio && (
                <div className='request-detail-section'>
                    {/* Leave/delete requests (author-exit-request) store the
                        author's optional note in `bio`. */}
                    <label className='bff-label'>
                        {['leave_platform', 'delete_account'].includes(request.request_type)
                            ? 'Note from author'
                            : 'Bio'}
                    </label>
                    <p className='request-detail-text'>{request.bio}</p>
                </div>
            )}

            {request.genre_interest && (
                <div className='request-detail-section'>
                    <label className='bff-label'>Genre Interest</label>
                    <p className='request-detail-text'>{request.genre_interest}</p>
                </div>
            )}

            {request.writing_sample_link && (
                <div className='request-detail-section'>
                    <label className='bff-label'>Writing Sample</label>
                    <a href={request.writing_sample_link} target='_blank' rel='noopener noreferrer' className='request-detail-link'>
                        View writing sample →
                    </a>
                </div>
            )}

            <div className='request-detail-section'>
                <label className='bff-label' htmlFor='req-status'>Status</label>
                <Select
                    variant='form'
                    size='sm'
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    disabled={isApproved}
                >
                    {statusOptions.map(s => (
                        <option key={s} value={s}>
                            {isExitRequest && s === 'in_progress'
                                ? 'In Progress — wrapping up'
                                : REQUEST_STATUS_LABELS[s] || s}
                        </option>
                    ))}
                </Select>

            </div>

            <div className='request-detail-section'>
                <label className='bff-label bff-label--toggle' htmlFor='req-contact'>
                    <input
                        id='req-contact'
                        type='checkbox'
                        checked={formData.contact_attempted}
                        onChange={(e) => setFormData(prev => ({ ...prev, contact_attempted: e.target.checked }))}
                        disabled={isApproved}
                    />
                    Contact attempted
                </label>
            </div>

            <div className='request-detail-section'>
                <label className='bff-label' htmlFor='req-admin-notes'>
                    Admin Notes <span className='bff-hint-inline'>(internal)</span>
                </label>
                <textarea
                    id='req-admin-notes'
                    className='bff-textarea'
                    rows={3}
                    value={formData.admin_notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, admin_notes: e.target.value }))}
                    disabled={isApproved}
                />
            </div>

            <div className='request-detail-section'>
                <label className='bff-label' htmlFor='req-reader-notes'>
                    Reader Notes <span className='bff-hint-inline'>(visible to user)</span>
                </label>
                <textarea
                    id='req-reader-notes'
                    className='bff-textarea'
                    rows={3}
                    value={formData.reader_notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, reader_notes: e.target.value }))}
                    disabled={isApproved}
                />
            </div>

            {!isApproved && (
                <Button
                    variant='secondary'
                    size='md'
                    onClick={handleUpdate}
                    disabled={isUpdating}
                >
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                </Button>
            )}

            {!isApproved && (
                <div className='request-approve-section'>
                    <h3>{approveCopy?.title || 'Approve Request'}</h3>
                    {approveCopy?.note && (
                        <p className='section-note'>{approveCopy.note}</p>
                    )}
                    {request.request_type === 'new_author' && (
                        <>
                            <div className='bff-field'>
                                <label className='bff-label' htmlFor='req-first-name'>
                                    First Name <span className='bff-required'>*</span>
                                </label>
                                <input
                                    id='req-first-name'
                                    type='text'
                                    className='bff-input'
                                    value={approveData.first_name}
                                    onChange={(e) => setApproveData(prev => ({ ...prev, first_name: e.target.value }))}
                                />
                            </div>
                            <div className='bff-field'>
                                <label className='bff-label' htmlFor='req-last-name'>
                                    Last Name <span className='bff-required'>*</span>
                                </label>
                                <input
                                    id='req-last-name'
                                    type='text'
                                    className='bff-input'
                                    value={approveData.last_name}
                                    onChange={(e) => setApproveData(prev => ({ ...prev, last_name: e.target.value }))}
                                />
                            </div>
                        </>
                    )}
                    <Button
                        variant='primary'
                        size='lg'
                        onClick={handleApprove}
                        disabled={isApproving}
                    >
                        {isApproving ? 'Working...' : approveCopy?.button || 'Approve Request'}
                    </Button>
                </div>
            )}

            {isApproved && (
                <p className='form-success'>
                    {request.request_type === 'delete_account'
                        ? 'This account has been deleted.'
                        : approveCopy
                            ? 'This request has been completed.'
                            : 'This request has been approved.'}
                </p>
            )}

            {error && <p className='form-error'>{error}</p>}
            {success && <p className='form-success'>{success}</p>}
        </div>
    )
}