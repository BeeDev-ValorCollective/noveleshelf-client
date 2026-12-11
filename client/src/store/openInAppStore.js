import { create } from 'zustand'

// Holds the Expo handoff URL waiting for the user's tap on phones
// (see sendToExpo in utils/authHandoff.js and OpenInAppPrompt.jsx).
const useOpenInAppStore = create((set) => ({
    url: null,
    show: (url) => set({ url }),
    clear: () => set({ url: null }),
}))

export default useOpenInAppStore
