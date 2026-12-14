import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { DB_API, ENDPOINTS } from '../../utils/api'
import BookApprovalList from '../../components/AdminComponents/BookApprovalList'
import BookApprovalDetail from '../../components/AdminComponents/BookApprovalDetail'
import Button from '../../components/ui/Button'
import { ADMIN_DEFAULT_PAGE_SIZE } from '../../utils/adminList'
import '../../components/AdminComponents/adminComponents.css'

export default function AdminBookApprovals() {
    const navigate = useNavigate()
    const accessToken = useAuthStore((state) => state.accessToken)

    const [books, setBooks] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [statusFilter, setStatusFilter] = useState('pending_approval')
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    // '' | 'visible' | 'hidden' -> is_visible on the server
    const [visibilityFilter, setVisibilityFilter] = useState('')
    const [order, setOrder] = useState('newest')
    const [pageSize, setPageSize] = useState(ADMIN_DEFAULT_PAGE_SIZE)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [selectedBook, setSelectedBook] = useState(null)

    // Search runs on the server; wait for typing to pause before fetching.
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim())
            setPage(1)
        }, 300)
        return () => clearTimeout(timer)
    }, [search])

    const fetchBooks = async (signal) => {
        setIsLoading(true)
        setError(null)
        try {
            const params = new URLSearchParams({ page, page_size: pageSize, order })
            if (statusFilter) params.append('status', statusFilter)
            if (debouncedSearch) params.append('search', debouncedSearch)
            if (visibilityFilter) params.append('is_visible', visibilityFilter === 'visible' ? 'true' : 'false')
            const res = await fetch(`${DB_API}${ENDPOINTS.adminBooks}?${params}`, {
                headers: { Authorization: `Bearer ${accessToken}` },
                signal,
            })
            const data = await res.json()
            if (res.ok) {
                setBooks(data.results)
                setTotalPages(data.total_pages)
            } else {
                setError(data.error || 'Could not load books.')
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
        fetchBooks(controller.signal)
        return () => controller.abort()
    }, [accessToken, statusFilter, visibilityFilter, debouncedSearch, order, pageSize, page])

    const handleBookUpdated = (updatedBook) => {
        setBooks(prev => prev.map(b => b.id === updatedBook.id ? updatedBook : b))
        setSelectedBook(updatedBook)
    }

    const handleBookActioned = (updatedBook) => {
        setBooks(prev => prev.map(b => b.id === updatedBook.id ? updatedBook : b))
        setSelectedBook(null)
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
                <h1>Books</h1>
            </div>

            {isLoading && <p className='section-note'>Loading...</p>}
            {error && <p className='form-error'>{error}</p>}

            {/* Stays mounted while loading so the search box keeps focus */}
            <div className='admin-layout'>
                <BookApprovalList
                    books={books}
                    search={search}
                    onSearch={setSearch}
                    visibilityFilter={visibilityFilter}
                    onVisibilityFilter={setVisibilityFilter}
                    selectedBook={selectedBook}
                    onSelect={setSelectedBook}
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    statusFilter={statusFilter}
                    onStatusFilter={setStatusFilter}
                    order={order}
                    onOrder={setOrder}
                    pageSize={pageSize}
                    onPageSize={setPageSize}
                />
                <div className='admin-detail'>
                    {!selectedBook && (
                        <p className='section-note'>Select a book to review.</p>
                    )}
                    {selectedBook && (
                        <BookApprovalDetail
                            book={selectedBook}
                            accessToken={accessToken}
                            onUpdated={handleBookUpdated}
                            onActioned={handleBookActioned}
                            onClose={() => setSelectedBook(null)}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}