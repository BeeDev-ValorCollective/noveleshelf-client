import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { DB_API, ENDPOINTS } from '../../utils/api'
import BookReportList from '../../components/AdminComponents/BookReportList'
import BookReportDetail from '../../components/AdminComponents/BookReportDetail'
import Button from '../../components/ui/Button'
import { ADMIN_DEFAULT_PAGE_SIZE } from '../../utils/adminList'
import '../../components/AdminComponents/adminComponents.css'

// Admin → Reports: books readers reported from the app ("Report this book",
// Apple guideline 1.2 / Google UGC policy). Server: books/admin/reports/.
// Opens on Open reports -- those need a decision.
export default function AdminReports() {
    const navigate = useNavigate()
    const accessToken = useAuthStore((state) => state.accessToken)

    const [reports, setReports] = useState([])
    const [contentRatings, setContentRatings] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [statusFilter, setStatusFilter] = useState('open')
    const [reasonFilter, setReasonFilter] = useState('')
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [order, setOrder] = useState('newest')
    const [pageSize, setPageSize] = useState(ADMIN_DEFAULT_PAGE_SIZE)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [selectedReport, setSelectedReport] = useState(null)

    // Ratings for the re-rate dropdown (Vite sees every rating).
    useEffect(() => {
        fetch(`${DB_API}${ENDPOINTS.referenceData}`)
            .then(res => res.json())
            .then(data => setContentRatings(data.content_ratings || []))
            .catch(err => console.error('Content ratings fetch error:', err))
    }, [])

    // Search runs on the server; wait for typing to pause before fetching.
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim())
            setPage(1)
        }, 300)
        return () => clearTimeout(timer)
    }, [search])

    const fetchReports = async (signal) => {
        setIsLoading(true)
        setError(null)
        try {
            const params = new URLSearchParams({ page, page_size: pageSize, order })
            if (statusFilter) params.append('status', statusFilter)
            if (reasonFilter) params.append('reason', reasonFilter)
            if (debouncedSearch) params.append('search', debouncedSearch)
            const res = await fetch(`${DB_API}${ENDPOINTS.adminBookReports}?${params}`, {
                headers: { Authorization: `Bearer ${accessToken}` },
                signal,
            })
            const data = await res.json()
            if (res.ok) {
                setReports(data.results)
                setTotalPages(data.total_pages)
            } else {
                setError(data.error || 'Could not load reports.')
            }
        } catch (err) {
            if (err.name === 'AbortError') return
            setError('Unable to connect. Please try again.')
        } finally {
            if (!signal.aborted) setIsLoading(false)
        }
    }

    useEffect(() => {
        if (!accessToken) return
        // Abort the previous request so a slow, older response can't overwrite a newer one.
        const controller = new AbortController()
        fetchReports(controller.signal)
        return () => controller.abort()
    }, [accessToken, statusFilter, reasonFilter, debouncedSearch, order, pageSize, page])

    const handleReportUpdated = (updated) => {
        setReports(prev => prev.map(r => r.id === updated.id ? updated : r))
        setSelectedReport(updated)
    }

    return (
        <div className='admin-page'>
            <div className='admin-page-header'>
                <Button
                    variant='primary'
                    size='sm'
                    onClick={() => navigate('/dashboard')}
                >
                    ← Back to dashboard
                </Button>
                <h1>Reports</h1>
            </div>

            <p className='section-note'>
                Books readers reported from the app. Open reports need a decision — aim for within 24 hours.
            </p>

            {isLoading && <p className='section-note'>Loading...</p>}
            {error && <p className='form-error'>{error}</p>}

            {/* Stays mounted while loading so the search box keeps focus */}
            <div className='admin-layout'>
                <BookReportList
                    reports={reports}
                    search={search}
                    onSearch={setSearch}
                    selectedReport={selectedReport}
                    onSelect={setSelectedReport}
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    statusFilter={statusFilter}
                    onStatusFilter={setStatusFilter}
                    reasonFilter={reasonFilter}
                    onReasonFilter={setReasonFilter}
                    order={order}
                    onOrder={setOrder}
                    pageSize={pageSize}
                    onPageSize={setPageSize}
                />
                <div className='admin-detail'>
                    {!selectedReport && (
                        <p className='section-note'>Select a report to review.</p>
                    )}
                    {selectedReport && (
                        <BookReportDetail
                            report={selectedReport}
                            contentRatings={contentRatings}
                            accessToken={accessToken}
                            onReportUpdated={handleReportUpdated}
                            onClose={() => setSelectedReport(null)}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
