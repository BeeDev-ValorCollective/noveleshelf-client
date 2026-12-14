import { useState, useEffect } from 'react'
import { DB_API, ENDPOINTS } from '../../../utils/api'
import Button from '../../ui/Button'
import './adminDash.css'

// Users deactivated for not verifying their email who asked to be
// reactivated from the login screen (auth/request-reactivation/). One click
// reactivates the account, restarts the 7-day grace period and sends a new
// verification email (admin/users/reactivate-and-verify/).
export default function ReactivationRequestsPanel({ accessToken }) {
    const [users, setUsers] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [workingId, setWorkingId] = useState(null)

    useEffect(() => {
        if (!accessToken) return
        fetchRequests()
    }, [accessToken])

    const fetchRequests = async () => {
        setIsLoading(true)
        setError(null)
        try {
            const params = new URLSearchParams({
                reactivation_requested: 'true',
                order: 'oldest',
                page_size: 10,
            })
            const res = await fetch(`${DB_API}${ENDPOINTS.adminListUsers}?${params}`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            })
            const data = await res.json()
            if (res.ok) {
                setUsers(data.results || [])
            } else {
                setError(data.error || 'Could not load reactivation requests.')
            }
        } catch {
            setError('Unable to connect.')
        } finally {
            setIsLoading(false)
        }
    }

    const handleReactivate = async (user) => {
        const confirmed = window.confirm(
            `Reactivate ${user.email} and send a new verification email?`
        )
        if (!confirmed) return

        setWorkingId(user.id)
        setError(null)
        setSuccess(null)
        try {
            const res = await fetch(`${DB_API}${ENDPOINTS.adminReactivateAndVerify}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: user.id }),
            })
            const data = await res.json().catch(() => ({}))
            if (res.ok) {
                setUsers(prev => prev.filter(u => u.id !== user.id))
                setSuccess(data.message || `${user.email} reactivated.`)
            } else {
                setError(data.error || 'Could not reactivate this user.')
            }
        } catch {
            setError('Unable to connect.')
        } finally {
            setWorkingId(null)
        }
    }

    return (
        <section className='dashboard-section'>
            <div className='pending-panel-header'>
                <h2 className='pending-panel-title'>Reactivation Requests</h2>
                <Button
                    variant='ghost'
                    size='sm'
                    href='/admin/users?filter=reactivation'
                    className='view-all-link'
                >
                    View All
                </Button>
            </div>

            {isLoading && <p className='section-note'>Loading...</p>}
            {error && <p className='form-error'>{error}</p>}
            {success && <p className='form-success'>{success}</p>}
            {!isLoading && !error && users.length === 0 && (
                <p className='section-note'>No reactivation requests.</p>
            )}

            {!isLoading && users.length > 0 && (
                <div className='table-responsive'>
                    <table className='pending-table'>
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Requested</th>
                                <th>Note</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.email}</td>
                                    <td>
                                        {user.reactivation_requested_at
                                            ? new Date(user.reactivation_requested_at).toLocaleDateString()
                                            : '—'}
                                    </td>
                                    <td>{user.reactivation_note || '—'}</td>
                                    <td>
                                        <Button
                                            variant='primary'
                                            size='sm'
                                            onClick={() => handleReactivate(user)}
                                            disabled={workingId === user.id}
                                        >
                                            {workingId === user.id
                                                ? 'Working...'
                                                : 'Reactivate & send verification'}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}
