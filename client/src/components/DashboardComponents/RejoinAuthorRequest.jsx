import { useState } from 'react'
import { DB_API, ENDPOINTS } from '../../utils/api'
import Button from '../ui/Button'

// Shown to authors who left (author profile switched off, is_active false).
// Sends a 'rejoin_platform' author request -- an admin approves it from
// Author Requests, which switches the profile back on and shows the books
// that were hidden when they left. Paid and free both need approval.
// leftPaid / leftFree: which profiles are switched off. The paid/free/both
// choice is only asked when both are.
export default function RejoinAuthorRequest({ accessToken, leftPaid, leftFree }) {
    const [isOpen, setIsOpen] = useState(false)
    const [note, setNote] = useState('')
    const [authorType, setAuthorType] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const leftBoth = leftPaid && leftFree
    const profileLabel = leftBoth ? 'author' : leftPaid ? 'paid author' : 'free author'

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (leftBoth && !authorType) {
            setError('Please choose which author profile you want back.')
            return
        }

        setIsSubmitting(true)
        try {
            const res = await fetch(`${DB_API}${ENDPOINTS.authorRequestSubmit}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    request_type: 'rejoin_platform',
                    author_type: leftBoth ? authorType : undefined,
                    bio: note.trim() || undefined,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (res.ok) {
                setSuccess("Your request to rejoin has been sent. We'll be in touch soon.")
                setNote('')
            } else {
                setError(data.error || 'Could not send your request.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className='upgrade-card'>
            <div className='upgrade-card-header'>
                <h3 className='upgrade-card-title'>Rejoin as an Author</h3>
            </div>

            {success ? (
                <p className='form-success'>{success}</p>
            ) : !isOpen ? (
                <>
                    <p className='upgrade-card-description'>
                        You left as a {profileLabel}. Send a request to come back — once our team
                        approves it, your author profile and the books that were hidden when you
                        left will be available again.
                    </p>
                    <Button variant='primary' onClick={() => setIsOpen(true)}>
                        Request to Rejoin
                    </Button>
                </>
            ) : (
                <form onSubmit={handleSubmit} className='rejoin-form'>
                    {leftBoth && (
                        <div className='rejoin-options'>
                            <p className='upgrade-card-description'>Which author profile do you want back?</p>
                            {[
                                ['paid', 'My paid author profile'],
                                ['free', 'My free author profile'],
                                ['both', 'Both'],
                            ].map(([value, label]) => (
                                <label key={value} className='rejoin-option'>
                                    <input
                                        type='radio'
                                        name='rejoin-author-type'
                                        value={value}
                                        checked={authorType === value}
                                        onChange={(e) => setAuthorType(e.target.value)}
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                    )}

                    <textarea
                        className='bff-input'
                        rows={3}
                        maxLength={1000}
                        placeholder="Anything you'd like us to know? (optional)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />

                    {error && <p className='form-error'>{error}</p>}

                    <div className='rejoin-actions'>
                        <Button type='submit' variant='primary' size='sm' disabled={isSubmitting}>
                            {isSubmitting ? 'Sending...' : 'Send request'}
                        </Button>
                        <Button type='button' variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            )}
        </div>
    )
}
