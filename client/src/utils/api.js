export const DB_API = import.meta.env.VITE_DB_API

const MEDIA_URL = import.meta.env.VITE_DB_MEDIA

export const getMediaUrl = (path) => {
    if (!path) return null
    return `${MEDIA_URL}${path.startsWith('/') ? path.slice(1) : path}`
}

export const ENDPOINTS = {
    // ─── User / Auth ──────────────────────────────────────────────
    login: 'auth/login/',
    logout: 'auth/logout/',
    signup: 'auth/register/',
    me: 'auth/me/',
    verifyEmail: (token) => `auth/verify-email/?token=${token}`,
    resendVerification: 'auth/resend-verification/',
    forgotPassword: 'auth/forgot-password/',
    requestReactivation: 'auth/request-reactivation/',
    resetPassword: 'auth/reset-password/',
    createHandoffToken: 'auth/create-handoff-token/',
    exchangeHandoffToken: 'auth/exchange-handoff-token/',
    changePassword: 'user/change-password/',
    changeEmail: 'user/change-email/',
    updateProfile: 'user/profile/update/',
    adminProfileUpdate: 'user/admin-profile/update/',
    authorProfileUpdate: 'user/author-profile/update/',
    defaultRoleUpdate: 'user/default-role/update/',
    freeAuthorProfileUpdate: 'user/free-author-profile/update/',
    moderatorProfileUpdate: 'user/moderator-profile/update/',
    deleteAccount: 'user/delete-account/',
    authorExitRequest: 'user/author-exit-request/',

    // ─── Follow ───────────────────────────────────────────────────
    follow: {
        list: 'follow/reader/following/',

        status: (profileType, profileId) =>
            `follow/reader/following/status/${profileType}/${profileId}/`,

        unfollow: (followId) =>
            `follow/reader/following/${followId}/`,
    },

    // ─── Stats ────────────────────────────────────────────────────
    readerStats: 'books/reader/stats/',

    // ─── Author Requests ──────────────────────────────────────────
    upgradeToFreeAuthor: 'user/free-author/upgrade/',
    authorRequestSubmit: 'user/author-request/submit/',
    authorRequestList: 'user/author-requests/',

    // ─── Books — Public ───────────────────────────────────────────
    referenceData: 'books/public/books/reference-data/',
    featured: 'books/public/featured/',
    library: 'books/public/books/',
    publicBookDetail: (id) => `books/public/books/${id}/`,
    authors: 'public/authors/',
    publicAuthorDetail: (username) => `public/authors/${username}/`,
    readerBookDetail: (id) => `books/reader/library/book/${id}/`,
    // POST { book_id } adds a book to the reader's shelf
    readerAddBook: 'books/reader/library/',

    // ─── Books — Author ───────────────────────────────────────────
    bookCreate: 'books/author/books/create/',
    bookList: 'books/author/books/',
    bookDetail: (id) => `books/author/books/${id}/`,
    bookUpdate: 'books/author/books/update/',
    bookSubmit: 'books/author/books/submit/',
    bookDelete: 'books/author/books/delete/',

    genreAdd: 'books/author/books/genres/add/',
    genreRemove: 'books/author/books/genres/remove/',
    keywordAdd: 'books/author/books/keywords/add/',
    keywordRemove: 'books/author/books/keywords/remove/',
    relationshipTagAdd: 'books/author/books/relationship-tags/add/',
    relationshipTagRemove: 'books/author/books/relationship-tags/remove/',

    chapterCreate: 'books/author/chapters/create/',
    chapterList: 'books/author/chapters/',
    chapterUpdate: 'books/author/chapters/update/',
    chapterPublish: 'books/author/chapters/publish/',
    chapterUnpublish: 'books/author/chapters/unpublish/',
    chapterDelete: 'books/author/chapters/delete/',

    pageCreateUpdate: 'books/author/pages/create-update/',
    pagePublish: 'books/author/pages/publish/',
    pageUnpublish: 'books/author/pages/unpublish/',
    pageDelete: 'books/author/pages/delete/',

        // ─── Author ───────────────────────────────────────────

    author: {
        stats: (profileType) =>
            `follow/author/stats/?profile_type=${profileType}`,
    },

    // ─── Currency ──────────────────────────────────────────────
    listQuillBundles: 'currency/quills/bundles/',
    createQuillCheckout: 'currency/quills/checkout/create/',
    checkQuillPurchaseStatus: 'currency/quills/checkout/status/',
    redeemPromoCode: 'currency/promo/redeem/',
    redeemReferralCode: 'currency/referral/redeem/',
    // ─── Admin ─────────────────────────────────────────────────
    adminGiftCurrency: 'currency/admin/gift/',
    adminAuthorRequests: 'admin/users/author-requests/',
    adminAuthorReqUpdate: 'admin/users/author-request/update/',
    adminAuthorReqApprove: 'admin/users/author-request/approve/',
    adminBooks: 'books/admin/books/',
    adminBookUpdate: 'books/admin/books/update/',
    adminBookApprove: 'books/admin/books/approve/',
    adminBookRequestChanges: 'books/admin/books/request-changes/',
    adminBookReject: 'books/admin/books/reject/',
    adminBookReports: 'books/admin/reports/',
    adminBookReportUpdate: 'books/admin/reports/update/',
    adminListUsers: 'admin/users/list/',
    adminDeactivateUser: 'admin/users/deactivate-user/',
    adminReactivateUser: 'admin/users/reactivate-user/',
    adminResendVerification: 'admin/users/resend-verification/',
    adminReactivateAndVerify: 'admin/users/reactivate-and-verify/',
    adminDeleteAccount: 'admin/users/delete-account/',
    adminUpgradeToAuthor: 'admin/users/author-upgrade/',
    adminUpgradeToAdmin: 'admin/users/admin-upgrade/',
    adminUpgradeToModerator: 'admin/users/moderator-upgrade/',
    adminAuthorUpdate: 'admin/users/author-update/',
    adminFreeAuthorUpdate: 'admin/users/free-author/update/',
    adminCreatePromoCode: 'currency/promo/admin/create/',
    adminListPromoCodes: 'currency/promo/admin/list/',
    adminUpdatePromoCode: (code) =>
        `currency/promo/admin/${code}/update/`,
}