import useAuthStore from '../../store/authStore'
import FreeAuthorUpgrade from './FreeAuthorUpgrade'
import PaidAuthorRequest from './PaidAuthorRequest'
import RejoinAuthorRequest from './RejoinAuthorRequest'
import Button from '../ui/Button'

export default function AuthorUpgradeSection({ onLoginClick }) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
    const user = useAuthStore((state) => state.user)
    const accessToken = useAuthStore((state) => state.accessToken)

    const hasPaidAuthor = !!user?.author_profile
    const hasFreeAuthor = !!user?.free_author_profile

    // Profiles they left (switched off, not deleted). They still "have" the
    // profile, so the apply cards stay hidden; they get a rejoin card instead.
    const leftPaid = user?.author_profile?.is_active === false
    const leftFree = user?.free_author_profile?.is_active === false
    const showRejoin = isAuthenticated && (leftPaid || leftFree)

    // Logged in and already has both profiles — nothing left to show
    if (isAuthenticated && hasPaidAuthor && hasFreeAuthor && !showRejoin) return null

    return (
        <div className='author-upgrade-section'>

            {/* REJOIN CARD -- authors who left */}
            {showRejoin && (
                <RejoinAuthorRequest
                    accessToken={accessToken}
                    leftPaid={leftPaid}
                    leftFree={leftFree}
                />
            )}

            {/* FREE AUTHOR UPGRADE CARD */}
            {(!isAuthenticated || !hasFreeAuthor) && (
                isAuthenticated ? (
                    <FreeAuthorUpgrade
                        accessToken={accessToken}
                        hasPaidAuthor={hasPaidAuthor}
                        onUpgradeSuccess={() => window.location.reload()}
                    />
                ) : (
                    <div className='upgrade-card'>
                        <div className='upgrade-card-header'>
                            <h3 className='upgrade-card-title'>Share Your Stories for Free</h3>
                            <Button
                                href='https://docs.google.com/document/d/1qZxG4koWdDWVJkMO2ZFBVrTHplwpIU1U_EpzWGAFLOk/edit?usp=sharing'
                                variant='bare'
                                className='upgrade-card-learn-more'
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Learn more about free authorship →
                            </Button>
                        </div>
                        <p className='upgrade-card-description'>
                            No approval needed — upgrade instantly and start publishing. Your books will always be free to read.
                        </p>
                        <Button
                            variant='primary'
                            size='md'
                            onClick={onLoginClick}
                        >
                            Sign In to Get Started
                        </Button>
                    </div>
                )
            )}

            {/* PAID AUTHOR REQUEST CARD */}
            {(!isAuthenticated || !hasPaidAuthor) && (
                isAuthenticated ? (
                    <PaidAuthorRequest 
                        accessToken={accessToken} 
                        user={user} 
                    />
                ) : (
                    <div className='upgrade-card'>
                        <div className='upgrade-card-header'>
                            <h3 className='upgrade-card-title'>Become a Paid Author</h3>
                            <Button
                                href='https://docs.google.com/document/d/1qZxG4koWdDWVJkMO2ZFBVrTHplwpIU1U_EpzWGAFLOk/edit?usp=sharing'
                                variant='bare'
                                className='upgrade-card-learn-more'
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Learn more about paid authorship →
                            </Button>
                        </div>
                        <p className='upgrade-card-description'>
                            Apply to join as a paid author. Share your writing sample and genre interests — our team will review your request.
                        </p>
                        <Button
                            variant='primary'
                            size='md'
                            onClick={onLoginClick}
                        >
                            Sign In to Apply
                        </Button>
                    </div>
                )
            )}

        </div>
    )
}