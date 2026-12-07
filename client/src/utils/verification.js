// The server returns 403 { verification_required: true, detail: "Please verify
// your email to ..." } when an unverified user tries to read or to earn/spend
// currency (server/utils/verification.py). VerificationBanner (top of every
// page) already has the Resend button, so point there.
export function verificationRequiredMessage(data) {
    if (!data?.verification_required) return null
    return `${data.detail} You can resend the verification email from the banner at the top of the page.`
}
