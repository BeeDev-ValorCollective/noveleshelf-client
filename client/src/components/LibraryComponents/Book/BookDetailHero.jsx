import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { DB_API, ENDPOINTS, getMediaUrl } from '../../../utils/api'
import { UserStar, BookmarkPlus, BookOpenCheck } from 'lucide-react'
import useAuthStore from '../../../store/authStore'
import { sendToExpo } from '../../../utils/authHandoff'
import Button from '../../ui/Button'

// Ratings the iOS app doesn't list (server: booksApp/platform_filters.py).
// For these, readers add the book here and read it from their shelf in any app.
const SHELF_NOTE_RATINGS = ['E', 'X']

export default function BookDetailHero({ book, isFollowingAuthor, isFollowLoading, onAuthorFollow, isOwnBook, isInShelf, onAddedToShelf }) {
    const { author } = book
    const navigate = useNavigate()
    const location = useLocation()
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
    const accessToken = useAuthStore((state) => state.accessToken)

    const [isAdding, setIsAdding] = useState(false)
    const [shelfError, setShelfError] = useState('')

    // Adds the book to the shelf right here (the app may not list every book,
    // so Vite can't rely on the app's book page for adding). Once it's on the
    // shelf the button opens it in the app.
    const handleAddToShelf = async () => {
        if (!isAuthenticated) {
            navigate('/login', { state: { from: location.pathname } })
            return
        }

        if (isInShelf) {
            sendToExpo(`(protected)/(reader-tabs)/book/${book.id}`)
            return
        }

        setIsAdding(true)
        setShelfError('')
        try {
            const res = await fetch(`${DB_API}${ENDPOINTS.readerAddBook}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ book_id: book.id }),
            })
            const data = await res.json().catch(() => ({}))
            if (res.ok) {
                onAddedToShelf?.()
            } else {
                console.error('Unable to add book to shelf:', data)
                setShelfError(data.detail || 'Could not add this book to your shelf.')
            }
        } catch (err) {
            console.error('Add to shelf request failed:', err)
            setShelfError('Unable to connect. Please try again.')
        } finally {
            setIsAdding(false)
        }
    }

    const shelfButtonLabel = !isAuthenticated
        ? 'Sign in to Add'
        : isInShelf === null
            ? 'Checking your shelf…'
            : isAdding
                ? 'Adding…'
                : isInShelf
                    ? 'On Your Shelf — Open'
                    : 'Add to Shelf'

    const showShelfNote =
        SHELF_NOTE_RATINGS.includes(book.content_rating?.code) && !isInShelf

    return (
        <div className='bd-hero'>
            <div className='bd-cover-wrap'>
                <img
                    src={getMediaUrl(book.cover_image)}
                    alt={book.title}
                    className='bd-cover'
                />
                {book.is_complete && (
                    <span className='bd-badge bd-badge--complete'>✓ Complete</span>
                )}
                {book.is_new && (
                    <span className='bd-badge bd-badge--new'>New</span>
                )}
            </div>

            <div className='bd-hero-info'>
                <h1 className='bd-title'>{book.title}</h1>

                {author && (
                    <div className='bd-author-row'>
                        <p className='bd-author'>
                            by {author.display_name}
                        </p>

                        {isAuthenticated && !isOwnBook && (
                            <button
                                type='button'
                                className={
                                    isFollowingAuthor
                                        ? 'bd-follow-btn bd-follow-btn--following'
                                        : 'bd-follow-btn'
                                }
                                onClick={onAuthorFollow}
                                disabled={isFollowLoading}
                            >
                                {isFollowLoading
                                    ? '...'
                                    : isFollowingAuthor
                                        ? 'Following'
                                        : 'Follow'}
                            </button>
                        )}
                    </div>
                )}
                {book.is_founding_eligible && (
                    <span className='bd-founding-badge'><UserStar color="#ffd900" /> Founding Author Book</span>
                )}

                <div className='bd-meta-row'>
                    {book.content_rating && (
                        <span className='bd-rating-badge'>
                            {book.content_rating.code} — {book.content_rating.name}
                        </span>
                    )}
                    {book.book_tier && (
                        <span className='bd-tier-badge'>Tier {book.book_tier}</span>
                    )}
                </div>

                {book.genres?.length > 0 && (
                    <div className='bd-tags'>
                        {book.genres.map(g => (
                            <span key={g.id} className='bd-tag'>{g.name}</span>
                        ))}
                    </div>
                )}

                {book.relationship_tags?.length > 0 && (
                    <div className='bd-tags'>
                        {book.relationship_tags.map(t => (
                            <span key={t.id} className='bd-tag bd-tag--rel'>{t.name}</span>
                        ))}
                    </div>
                )}

                {book.keywords?.length > 0 && (
                    <div className='bd-tags'>
                        {book.keywords.map(k => (
                            <span key={k.id} className='bd-tag bd-tag--keyword'>{k.name}</span>
                        ))}
                    </div>
                )}

                <div className='bd-stats'>
                    <span>
                        {book.published_chapter_count} chapter{book.published_chapter_count !== 1 ? 's' : ''}
                    </span>
                    {book.published_chapter_count > 0 && book.free_chapters > 0 && (
                        <span>{Math.min(book.free_chapters, book.published_chapter_count)} free</span>
                    )}
                </div>
            </div>
            <div className="bd-shelf">
                <Button
                    variant='tertiary'
                    size='lg'
                    className='bd-shelf-btn'
                    onClick={handleAddToShelf}
                    disabled={isAuthenticated && (isInShelf === null || isAdding)}
                >
                    {isInShelf ? <BookOpenCheck size={18} /> : <BookmarkPlus size={18} />}
                    {shelfButtonLabel}
                </Button>
                {showShelfNote && (
                    <p className='bd-shelf-note'>
                        Add this book to your shelf to read it anytime in the Novel eShelf app.
                    </p>
                )}
                {shelfError && <p className='bd-shelf-note bd-shelf-note--error'>{shelfError}</p>}
            </div>
        </div>
    )
}