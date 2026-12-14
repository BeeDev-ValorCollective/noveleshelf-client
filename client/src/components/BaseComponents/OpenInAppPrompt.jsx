import useOpenInAppStore from '../../store/openInAppStore'
import './openInAppPrompt.css'

// Phones only (sendToExpo decides). The link is a real tap on an
// app.noveleshelf.com URL, so the phone opens the Novel eShelf app when it's
// installed and the web app when it isn't.
export default function OpenInAppPrompt() {
    const url = useOpenInAppStore((state) => state.url)
    const clear = useOpenInAppStore((state) => state.clear)

    if (!url) return null

    return (
        <div className='open-in-app-overlay' onClick={(e) => e.target === e.currentTarget && clear()}>
            <div className='open-in-app-box'>
                <h2 className='open-in-app-title'>Continue to Novel eShelf</h2>
                <p className='open-in-app-text'>
                    Opens in the Novel eShelf app if you have it, or in your browser if you don't.
                </p>
                <a className='open-in-app-button' href={url} onClick={() => clear()}>
                    Continue
                </a>
                <button type='button' className='open-in-app-cancel' onClick={clear}>
                    Cancel
                </button>
            </div>
        </div>
    )
}
