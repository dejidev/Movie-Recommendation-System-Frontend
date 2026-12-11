// Google Identity Services ("Sign in with Google"), loaded on demand.

type CredentialResponse = { credential: string }

type GoogleId = {
  initialize(config: {
    client_id: string
    callback: (response: CredentialResponse) => void
    ux_mode?: 'popup' | 'redirect'
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
    use_fedcm_for_prompt?: boolean
    use_fedcm_for_button?: boolean
  }): void
  renderButton(
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon'
      theme?: 'outline' | 'filled_blue' | 'filled_black'
      size?: 'large' | 'medium' | 'small'
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
      shape?: 'rectangular' | 'pill' | 'circle' | 'square'
      logo_alignment?: 'left' | 'center'
      width?: number
      /** Called when the button is clicked, before Google opens its window. */
      click_listener?: () => void
    },
  ): void
  cancel(): void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } }
  }
}

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

let loading: Promise<GoogleId> | null = null

/** Loads Google's script once and resolves with `google.accounts.id`. */
export function loadGoogleIdentity(): Promise<GoogleId> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  loading ??= new Promise<GoogleId>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('Google sign-in unavailable')))
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('Google sign-in failed to load'))
    }
    document.head.appendChild(script)
  })
  return loading
}
