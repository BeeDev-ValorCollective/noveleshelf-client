import useUser from "../../hooks/useUser";
import useAuthStore from '../../store/authStore'

import UpdateReaderProfile from '../../components/ProfileComponents/UpdateReaderProfile'
import UpdateAuthorProfile from "../../components/ProfileComponents/UpdateAuthorProfile"
import UpdateFreeAuthorProfile from "../../components/ProfileComponents/UpdateFreeAuthorProfile"
import UpdateModeratorProfile from '../../components/ProfileComponents/UpdateModeratorProfile'
import UpdateAdminProfile from '../../components/ProfileComponents/UpdateAdminProfile'
import DeleteAccountSection from '../../components/ProfileComponents/DeleteAccountSection'

export default function UpdateProfile() {

    const { user } = useUser()
    const currentRole = useAuthStore((state) => state.currentRole)

    if (!user) return <p>Loading...</p>

    let form
    switch(currentRole) {
        case 'admin':
            form = <UpdateAdminProfile />
            break
        case 'moderator':
            form = <UpdateModeratorProfile />
            break
        case 'author':
            form = <UpdateAuthorProfile />
            break
        case 'free_author':
            form = <UpdateFreeAuthorProfile />
            break
        default:
            form = <UpdateReaderProfile />
    }

    // Account deletion sits under every role's profile form.
    return (
        <>
            {form}
            <DeleteAccountSection />
        </>
    )
}
