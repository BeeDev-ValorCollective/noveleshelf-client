# Novel eShelf — Web Client

The web frontend for the Novel eShelf platform. Handles the public marketing/browse site plus author, admin, and moderator dashboards. The reading experience itself lives in the Expo mobile app, not here — see `noveleshelf-app`.

---

## Tech Stack
- **Build tool:** Vite
- **Framework:** React, React Router
- **State:** Zustand (`authStore` — `setTokens`, `setAuth`, `updateTokens`, `updateUser`, `setCurrentRole`, `clearAuth`)
- **API calls:** plain `fetch`, using a shared `ENDPOINTS` object (`utils/api.js`) and `VITE_DB_API` base URL — see `utils/api.js` for the full list of endpoints currently wired up
- **Media URLs:** `getMediaUrl()` helper in `utils/api.js`, prepends `VITE_DB_MEDIA`

---

## Local Development

```bash
npm install
npm run dev
```

Requires a `.env` file at the project root with local API/media URLs pointed at the Django server (see `noveleshelf-server` for running it locally). There is currently no `.env.example` — ask Melissa for the current variable set if setting this up fresh.

### Mobile preview dimensions
To preview at phone browser dimensions, use **418×824** (matches Melissa's iPhone) in browser dev tools' responsive mode.

---

## Environment Variables

This project keeps both local and live values for each environment-specific variable in `.env` at the same time, with one set commented out. Switching environments means commenting/uncommenting the relevant pairs rather than maintaining separate files.

**Before every build, confirm the live (uncommented) values are active** — building with local values pointed at a live deploy is a common mistake, since Vite bakes env vars into the build at build time, not at runtime.

---

## Deployment

Deploys as a static build (`dist/`) uploaded via cPanel file manager — there's no CI/CD pipeline, this is a manual process.

### Step 1 — Switch environment variables
In `.env`, comment out the local values and uncomment the live values (URLs, API base, media base, etc.).

### Step 2 — Build
```bash
npm run build
```
**Only run this after Step 1.** The build bakes whatever `.env` values are active at build time directly into the output — there's no way to fix this after the fact without rebuilding.

### Step 3 — Upload

Log in to iFast.

**For the preview site:**
- cPanel for `thehive-services`
- Navigate to the folder location below

**For the live site:**
- WHM → List Accounts → orange cPanel icon for `noveleshelf.com`
- Navigate to the folder location below

**Folder location (both):**
- File Manager → `public_html` → `valorSites` → `valor66`
- Empty the `assets` folder first
- Upload `index.html`, `robots.txt`, and `sitemap.xml` from the build's `dist/` folder into the `valor66` folder
- Upload the contents of `dist/assets/` into the `assets` folder
- Always reload the live URL after uploading to confirm it loaded correctly

> **Note on "valor66":** this folder name is a holdover from BeeDev's internal Valor Collective staging naming convention, not a Novel eShelf–specific name. Since Novel eShelf is now live, this same preview path doubles as the staging environment used ahead of Expo app store releases — kept here intentionally rather than renamed, so don't be confused by the mismatch between the folder name and the project name.

---

## Auth & sessions

- **Token storage:** access token in `sessionStorage` (per tab), refresh token in `localStorage` (shared across tabs). Access tokens last 1 day, refresh tokens 30 days, and refresh tokens rotate on every use.
- **Fetch wrapper:** `installAuthenticatedFetch()` in `utils/session.js` wraps `window.fetch` once (called at module scope in `App.jsx`). It tags every request with `X-Client-Platform: vite`, and when a `Bearer` request gets a 401 it refreshes the token and retries once. Auth endpoints (login, logout, signup, refresh, handoff) are skipped.
- **Shared refresh:** `refreshSession()` is the only code that calls `auth/refresh/`. Concurrent callers wait on the same request, because a second refresh with the same token would hit the blacklist and log the user out. It reads the refresh token from `localStorage` (another tab may have rotated it), saves both returned tokens via `updateTokens`, and calls `clearAuth()` if the refresh token is rejected.
- **Startup (`hooks/useUser.js`):** with an access token, calls `/me/`; a 401 drops the access token so the refresh branch runs instead of logging out. With only a refresh token, calls `refreshSession()`, then the effect re-runs and fetches `/me/` once. A network error during that startup refresh still logs the user out.
- **Expo → Vite handoff (`utils/authHandoff.js`, `hooks/useAuthHandoffListener.js`):** Expo sends `?handoff=<token>&role=<currentRole>`. `receiveFromExpo` logs the user in (default role), then switches to `role` if the user has that profile. Both params are stripped from the URL afterward.
- **Open in app (phones):** `sendToExpo` sends users to `${VITE_APP_URL}/handoff`. app.noveleshelf.com links are universal/app links, so they open the Novel eShelf app when installed and the web app otherwise. Phones only follow those from a direct tap, so when `VITE_OPEN_IN_APP=true` and the browser is a phone/tablet, `sendToExpo` fetches the handoff token and shows `BaseComponents/OpenInAppPrompt.jsx` ("Continue", a real link; tokens last 90s; state in `store/openInAppStore.js`). Desktop always redirects straight to the web app. `VITE_OPEN_IN_APP` stays off (commented out in `.env`) until the apps are live in the stores.
- **Purchase Quills** (`/purchase-quills`) is open to any logged-in role — quills go to the user's wallet, not a role profile.
- **Forgot password:** `/reset-password` (`ResetPassword.jsx`) sends the email to `auth/forgot-password/`. The emailed link is `/reset-password?token=…`, which renders `NewPassword.jsx` (also reachable at `/new-password/:token`); it posts `token`, `new_password`, `confirm_password` to `auth/reset-password/` and shows the server's errors (mismatch, < 8 chars, invalid/expired link → "Request a new reset link"). The Expo app's "Forgot password?" opens this page.

## Email verification

Unverified users can browse, shelve books and follow authors; reading chapters and earning/spending currency need a verified email (server returns 403 `verification_required`).

- **Banner:** `components/BaseComponents/VerificationBanner.jsx` shows on every page while unverified, with Resend (`auth/resend-verification/`). It re-checks `/me/` every 30s — not faster, since each `/me/` call bumps the day's `login` `DailyActivity` count.
- **Messages:** `utils/verification.js` → `verificationRequiredMessage(data)` turns a `verification_required` response into the server's message + "resend from the banner". Used by Purchase Quills, Redeem Promo and the dashboard promo box (the server puts this message in `detail`, not `error`).
- **Held rewards:** reader `StatsBar.jsx` shows "N Black Ink waiting — verify your email to claim it" from `pending_login_reward` (paid out on verification).
- **Deactivated accounts:** after the 7-day grace period the cron deactivates unverified users. Login gets `code: "unverified_deactivated"`, and `Login.jsx` offers "Request reactivation" (`components/AuthComponents/ReactivationRequest.jsx`: email + optional note → `auth/request-reactivation/`), which notifies all admins.
- **Admin side:** the admin dashboard's **Reactivation Requests** panel (`ReactivationRequestsPanel.jsx`) lists pending requests (email, date, note) with **Reactivate & send verification** (`admin/users/reactivate-and-verify/`: reactivates, restarts the 7-day grace period, sends a new email). "View All" opens User Management with `?filter=reactivation`.

## Admin lists

User Management, Author Requests, Books and Reports share `components/AdminComponents/AdminListControls.jsx` (Sort + "Show N" selects; options in `utils/adminList.js`). They map to the server's `order` (`newest`, `oldest`, `az`, `za`) and `page_size` (10/25/50/100, default 25 here) params, and changing either returns to page 1.

- User Management and Books search on the server (`search` param, debounced ~300ms, previous request aborted) using `AdminSearchBar.jsx` -- a pill search on its own full-width row, styled to match the admin dropdowns (`adminComponents.css`). The list stays mounted while loading so the search box keeps focus.
- **Books** (`/admin/books`, `AdminBookApprovals.jsx`; was Book Approvals -- `/admin/book-approvals` redirects): search by title or author, filter by status and visibility, Visibility column. The book panel's Visibility section has Hide/Show and Feature/Unfeature (`books/admin/books/update/`). Hiding here marks the book `hidden_reason='admin'`, so an author rejoining won't bring it back.
- User Management also filters by verification (Any / Verified / Not verified / Reactivation requested → `is_verified`, `reactivation_requested`). The user details panel has an **Account** section (Active/Deactivated, reactivation date + note) with state-dependent buttons: Reactivate & send verification (deactivated + unverified), Resend verification email (active + unverified), Reactivate account (deactivated + verified), Deactivate account (active). Results are applied locally because `refreshUser` only re-reads page 1.
- **Reports** (`/admin/reports`, `AdminReports.jsx`, `BookReportList.jsx`, `BookReportDetail.jsx`): books readers reported from the app. Opens on Open reports; filter by status/reason, search book/author/reporter email. The detail panel shows the report (reporter email is admin-only), signals (open reports on the book, readers who blocked the author), per-reason **What to do** steps plus **Rules for every report** (`utils/reports.js`), book actions (change rating via `content_rating_id` — E/X leaves the iOS library — and Hide/Show), Email the author, and close as Reviewed or Dismissed (a note is required). Server: `books/admin/reports/`.
- The Gift Ink panel searches users the same way (25 results, A–Z) and keeps the selected recipient even if a new search no longer includes them.

## Library

- **Add to shelf:** the book page's shelf button (`LibraryComponents/Book/BookDetailHero.jsx`) adds the book directly (`POST books/reader/library/`, `ENDPOINTS.readerAddBook`), then reads "On Your Shelf — Open" and opens it in the app. Needed because the iOS app doesn't list E/X books (server `booksApp/platform_filters.py`) — readers add them here and read them from their shelf in any app. E/X book pages show a neutral note: "Add this book to your shelf to read it anytime in the Novel eShelf app." Keep wording on the site neutral (no app-store specifics).
- **Filters:** one chip per section (server takes one ID per filter). The selected chip uses `.library-filter-chip--active` (`library-search.css`, overriding `.btn-secondary`); the Filter button shows the applied count.
- **FAQ:** `data/faq/platformFAQ.js` → "Apps, Web App & Your Shelf" section (full library on the website/web app, shelf works everywhere).
- **Account deletion page:** `/delete-account` (`views/DeleteAccount.jsx`, public) — steps for deleting in the app or on the site, the author request path, what's deleted/kept. It's the account deletion URL in Google Play's Data safety form.

## Account deletion, leaving and rejoining

- **Delete / leave:** Update Profile → `components/ProfileComponents/DeleteAccountSection.jsx`, same rules as the Expo app: readers, admins and moderators delete instantly with their password (`user/delete-account/`, server anonymizes the account); super admins can't; authors send a request (`user/author-exit-request/`) to stop being an author (paid / free / both, books get hidden) or delete their whole account.
- **Rejoin:** authors whose profile was switched off see a **Rejoin as an Author** card on the dashboard (`DashboardComponents/RejoinAuthorRequest.jsx`, inside `AuthorUpgradeSection`) → `user/author-request/submit/` with `rejoin_platform` (asks paid / free / both when both are off). Admin approval brings the profile and its `author_left` books back.
- **Admin side:** Author Requests shows the profile type and the author's note, and the approve button's label and explanation change per request type (`APPROVE_COPY` in `AuthorRequestDetail.jsx`). User Management's user panel has **Delete account** (`admin/users/delete-account/`; not for yourself or super admins).
- Switched-off author roles are hidden from the Header role switcher; if the current role was one of them it falls back to reader.

---

## Notes for developers

- Favicon / apple-touch-icon: `src/assets/images/favicon.png` (256×256 teal-frame app icon), linked in `index.html`. Don't swap `src/assets/images/shelf.png` for it — that file is also the header logo in `Header.jsx`.
- Header navigation uses anchor `href` tags rather than React Router's `navigate` for Login/Signup/Dashboard/Logout — established pattern, not an oversight.
- `ENDPOINTS` in `utils/api.js` mixes static string paths and function entries for dynamic segments (e.g. `bookDetail: (id) => \`books/author/books/${id}/\``) — follow this pattern when adding new endpoints rather than inlining URL strings in components.
- See `noveleshelf-server`'s README for the full current list of backend endpoints this client can call — `ENDPOINTS` should be kept in sync with it, but isn't automatically generated from it, so check both when adding a new feature.

---

[← Back to Repository README](../README.md)