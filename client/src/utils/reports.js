// Book reports (Admin → Reports). Reasons and statuses match
// booksApp BookReport.REASON_CHOICES / STATUS_CHOICES on the server.

export const REPORT_STATUS_OPTIONS = [
    { value: 'open', label: 'Open' },
    { value: 'reviewed', label: 'Reviewed — action taken' },
    { value: 'dismissed', label: 'Dismissed' },
]

export const REPORT_REASON_OPTIONS = [
    { value: 'sexual_content', label: 'Sexual content beyond its rating' },
    { value: 'violence', label: 'Graphic violence beyond its rating' },
    { value: 'hate_harassment', label: 'Hate or harassment' },
    { value: 'copyright', label: 'Plagiarism or copyright' },
    { value: 'spam_scam', label: 'Spam or scam' },
    { value: 'other', label: 'Other' },
]

// Shown on every report: the rules that apply whatever the reason.
export const REPORT_GENERAL_GUIDANCE = [
    'Review open reports within 24 hours. The app stores expect reports to be handled promptly.',
    'Check the book itself before acting. One report is a claim, not proof. Several open reports on the same book, or many readers blocking the author, are stronger signals.',
    "Readers are never told the outcome, and authors are never told who reported them. Don't share the reporter's email with the author.",
    'Close every report: "Reviewed" when you changed something, "Dismissed" when the book was fine. Add a note either way so the next admin knows what was decided.',
]

// What to do for each reason. `steps` are in the order an admin should work.
export const REPORT_GUIDANCE = {
    sexual_content: {
        summary: 'The reader says the sexual content is stronger than the book\'s rating.',
        steps: [
            'Compare the book with its rating. M allows open-door romance; E is for graphic sexual content; X is beyond explicit.',
            'If it belongs in a higher rating, re-rate it below. Re-rating to E or X automatically removes it from the iPhone app\'s library — readers who own it keep it.',
            'If it breaks the content rules at any rating, hide the book and contact the author.',
            'If the rating is right, dismiss the report.',
        ],
    },
    violence: {
        summary: 'The reader says the violence is more graphic than the book\'s rating.',
        steps: [
            'Compare the book with its rating. YA allows mild violence; M allows strong violence; E/X allow graphic violence.',
            'If it belongs in a higher rating, re-rate it below (E/X also leave the iPhone app\'s library).',
            'If it breaks the content rules at any rating, hide the book and contact the author.',
            'If the rating is right, dismiss the report.',
        ],
    },
    hate_harassment: {
        summary: 'The reader says the book contains hate speech or harassment.',
        steps: [
            'Hate or harassment aimed at real people or groups is not allowed at any rating — hide the book and contact the author.',
            'A villain or setting that uses hateful language inside the story can be fine at M or above. Use judgment and note your reasoning.',
            'For repeated or severe cases, deactivate the author from User Management.',
        ],
    },
    copyright: {
        summary: 'The reader says the book is copied or uses someone else\'s work.',
        steps: [
            'Hide the book while you check — readers who already own it keep access.',
            'Contact the author and ask them to confirm the work is theirs.',
            'If it\'s confirmed as copied, keep it hidden and consider deactivating the author. If it\'s original, show the book again and dismiss.',
        ],
    },
    spam_scam: {
        summary: 'The reader says the book is spam, filler, or promotes a scam or outside links.',
        steps: [
            'Check for advertising, outside payment links, filler chapters, or anything trying to move readers off Novel eShelf.',
            'If confirmed, hide the book and contact the author.',
            'If it\'s a real book, dismiss the report.',
        ],
    },
    other: {
        summary: 'The reader chose "Something else" — read their note.',
        steps: [
            'Decide which of the other reasons it is closest to and follow those steps.',
            'If it\'s not a content problem (a bug, a missing chapter), pass it on and dismiss the report with a note.',
        ],
    },
}
