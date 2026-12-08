import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { DB_API, ENDPOINTS } from '../../utils/api'
import Button from '../ui/Button'
import './updateProfile.css'

// Account deletion (Apple requires it in the app; we mirror it on the web).
// Server: userApp/account_deletion.py -- deletion anonymizes the account.
//  - Readers, admins, moderators: instant, password-confirmed.
//  - Super admins: can't delete (keeps at least one admin).
//  - Authors (paid or free): by request -- either stop being an author and
//    keep the reader account, or delete the whole account once their author
//    business is wrapped up.
// Based on the user's profiles, not the role they're currently viewing as.

const AUTHOR_REASON =
    "Author accounts can't be deleted instantly. We first need to wrap up your " +
    "author business with us (your books, readers who've purchased your chapters, " +
    "and any earnings owed to you). Send a request and our team will contact you to finish it."

// Client decision (Dec 8): leaving always hides the author's books.
const BOOKS_HIDDEN_NOTE =
    "Your books will be hidden from new readers. Readers who already have them " +
    "keep the chapters they've unlocked."

export default function DeleteAccountSection() {
    const navigate = useNavigate()
    const user = useAuthStore((state) => state.user)
    const accessToken = useAuthStore((state) => state.accessToken)
    const clearAuth = useAuthStore((state) => state.clearAuth)

    const [isOpen, setIsOpen] = useState(false)
    const [password, setPassword] = useState('')
    const [note, setNote] = useState('')
    const [requestType, setRequestType] = useState('leave_platform')
    // Only asked when they have both a paid and a free author profile.
    const [authorType, setAuthorType] = useState('')
    const [isWorking, setIsWorking] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    if (!user) return null

    const isSuperAdmin = Boolean(user.admin_profile?.is_super_admin)
    const isAuthor = Boolean(user.author_profile || user.free_author_profile)
    const hasBothAuthorProfiles = Boolean(user.author_profile && user.free_author_profile)

    const postJson = async (endpoint, body) => {
        const res = await fetch(`${DB_API}${endpoint}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        })
        const data = await res.json().catch(() => ({}))
        return { res, data }
    }

    const handleDelete = async (e) => {
        e.preventDefault()
        setError('')
        if (!password) {
            setError('Please enter your password to confirm.')
            return
        }
        if (!window.confirm('Permanently delete your account? This cannot be undone.')) return

        setIsWorking(true)
        try {
            const { res, data } = await postJson(ENDPOINTS.deleteAccount, { password })
            if (res.ok) {
                clearAuth()
                navigate('/', { replace: true })
            } else {
                setError(data.error || 'Could not delete your account.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsWorking(false)
        }
    }

    const handleAuthorRequest = async (e) => {
        e.preventDefault()
        setError('')
        if (!password) {
            setError('Please enter your password to confirm.')
            return
        }
        if (requestType === 'leave_platform' && hasBothAuthorProfiles && !authorType) {
            setError('Please choose which author profile you are leaving.')
            return
        }

        setIsWorking(true)
        try {
            const { res, data } = await postJson(ENDPOINTS.authorExitRequest, {
                password,
                request_type: requestType,
                author_type: requestType === 'leave_platform' && hasBothAuthorProfiles ? authorType : undefined,
                note,
            })
            if (res.ok) {
                setSuccess(data.message || 'Your request has been sent.')
                setPassword('')
                setNote('')
            } else {
                setError(data.error || 'Could not send your request.')
            }
        } catch {
            setError('Unable to connect. Please try again.')
        } finally {
            setIsWorking(false)
        }
    }

    return (
        <section className='dashboard-section delete-account-section'>
            <h2>{isAuthor ? 'Leave or Delete Account' : 'Delete Account'}</h2>

            {isSuperAdmin ? (
                <p className='section-note'>
                    Super admin accounts can't be deleted. Another super admin must be assigned first.
                </p>
            ) : !isOpen ? (
                <Button variant='secondary' size='sm' onClick={() => setIsOpen(true)}>
                    {isAuthor ? 'Leave as an author or delete my account' : 'Delete my account'}
                </Button>
            ) : success ? (
                <p className='form-success'>{success}</p>
            ) : isAuthor ? (
                <form onSubmit={handleAuthorRequest} className='delete-account-form'>
                    <p className='section-note'>{AUTHOR_REASON}</p>

                    <label className='delete-account-option'>
                        <input
                            type='radio'
                            name='author-exit'
                            value='leave_platform'
                            checked={requestType === 'leave_platform'}
                            onChange={(e) => setRequestType(e.target.value)}
                        />
                        Stop being an author and keep my reader account
                    </label>
                    {requestType === 'leave_platform' && (
                        <p className='section-note'>{BOOKS_HIDDEN_NOTE}</p>
                    )}
                    <label className='delete-account-option'>
                        <input
                            type='radio'
                            name='author-exit'
                            value='delete_account'
                            checked={requestType === 'delete_account'}
                            onChange={(e) => setRequestType(e.target.value)}
                        />
                        Delete my whole account
                    </label>

                    {requestType === 'leave_platform' && hasBothAuthorProfiles && (
                        <div className='delete-account-subchoice'>
                            <p className='section-note'>Which author profile are you leaving?</p>
                            {[
                                ['paid', 'My paid author profile'],
                                ['free', 'My free author profile'],
                                ['both', 'Both'],
                            ].map(([value, label]) => (
                                <label key={value} className='delete-account-option'>
                                    <input
                                        type='radio'
                                        name='author-type'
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
                    <input
                        type='password'
                        className='bff-input'
                        placeholder='Your password'
                        autoComplete='current-password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className='form-error'>{error}</p>}

                    <div className='delete-account-actions'>
                        <Button type='submit' variant='primary' size='sm' disabled={isWorking}>
                            {isWorking ? 'Sending...' : 'Send request'}
                        </Button>
                        <Button type='button' variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleDelete} className='delete-account-form'>
                    <p className='section-note'>Deleting your account is permanent and can't be undone. You will lose:</p>
                    <ul className='delete-account-list'>
                        <li>Your shelf and reading history</li>
                        <li>Any unspent Quills, Black Ink and Gold Ink in your wallet</li>
                        <li>Your profile and login</li>
                    </ul>
                    <p className='section-note'>
                        Reviews and comments you've posted stay up but no longer show your name.
                    </p>

                    <input
                        type='password'
                        className='bff-input'
                        placeholder='Enter your password to confirm'
                        autoComplete='current-password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className='form-error'>{error}</p>}

                    <div className='delete-account-actions'>
                        <Button type='submit' variant='primary' size='sm' disabled={isWorking}>
                            {isWorking ? 'Deleting...' : 'Permanently delete my account'}
                        </Button>
                        <Button type='button' variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            )}
        </section>
    )
}
