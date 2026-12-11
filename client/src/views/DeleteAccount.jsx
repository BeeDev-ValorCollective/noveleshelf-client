import PrivacyHero from '../components/BaseComponents/PrivacyTermsCookies/PrivacyTermsHero'
import '../components/BaseComponents/PrivacyTermsCookies/privacyTermsCookies.css'

// Public page (no login) explaining how to delete a Novel eShelf account.
// Linked as the account deletion URL in the Google Play Data safety form
// (https://noveleshelf.com/delete-account) -- Google requires a web page
// specific to the app that shows the steps. Keep in step with
// userApp/account_deletion.py and the Privacy Policy's deletion section.

const SupportEmail = import.meta.env.VITE_SUPPORT_EMAIL;

export default function DeleteAccount() {
    return (
        <>
            <PrivacyHero title="Delete Your Account" />
            <div className="privacy_content">
                <div className="section">
                    <h3>Novel eShelf account deletion</h3>
                    <p>
                        You can delete your Novel eShelf account yourself at any time, in the Novel eShelf
                        app or on this website. You'll need your password to confirm.
                    </p>
                </div>

                <div className="section">
                    <h3>In the app (iOS and Android)</h3>
                    <ol>
                        <li>Open the Novel eShelf app and log in.</li>
                        <li>Go to Settings.</li>
                        <li>Scroll to Delete Account and tap Delete my account.</li>
                        <li>Enter your password and confirm.</li>
                    </ol>
                </div>

                <div className="section">
                    <h3>On the website</h3>
                    <ol>
                        <li>Log in at <a href="/login">noveleshelf.com/login</a>.</li>
                        <li>On your Dashboard, choose Update Profile.</li>
                        <li>Scroll to Delete Account and select Delete my account.</li>
                        <li>Enter your password and confirm.</li>
                    </ol>
                </div>

                <div className="section">
                    <h3>Authors</h3>
                    <p>
                        Author accounts (paid or free) can't be deleted instantly, because we first need to
                        wrap up your books, readers who've purchased your chapters, and any earnings owed to
                        you. Follow the same steps above and choose to delete your whole account. This sends
                        a request, and our team will contact you to finish it. You can also choose to stop
                        being an author and keep your reader account.
                    </p>
                </div>

                <div className="section">
                    <h3>What is deleted</h3>
                    <ul>
                        <li>Your name, email address, date of birth, profile and avatar</li>
                        <li>Your shelf, reading history and the authors you follow</li>
                        <li>Your notifications and daily reward history</li>
                        <li>Any unspent Quills, Black Ink and Gold Ink in your wallet</li>
                        <li>Your login. Your account can't be recovered after deletion.</li>
                    </ul>
                    <p>Reader, admin and moderator accounts are deleted immediately.</p>
                </div>

                <div className="section">
                    <h3>What we keep</h3>
                    <p>
                        We keep records of payments and transactions where we need them for legal, tax or
                        accounting purposes, in a form that no longer identifies you. Reviews and comments
                        you posted stay up but no longer show your name. For an author, the pen name stays
                        on books that readers have already purchased.
                    </p>
                </div>

                <div className="section">
                    <h3>Can't log in?</h3>
                    <p>
                        If you can't access your account, email us
                        {SupportEmail ? (
                            <> at <a href={`mailto:${SupportEmail}?subject=Delete%20my%20account`}>{SupportEmail}</a></>
                        ) : null}{' '}
                        from the email address on your account and we'll help you delete it. See our{' '}
                        <a href="/privacy">Privacy Policy</a> for more about how we handle your data.
                    </p>
                </div>
            </div>
        </>
    )
}
