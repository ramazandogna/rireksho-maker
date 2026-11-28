/**
 * Optional Google Drive sync, entirely client-side: Google Identity Services
 * issues a short-lived token for drive.appdata, and the profile JSON lives in
 * the user's hidden app-data folder. Nothing passes through a server of ours.
 */

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const FILE = 'rirekisho-maker.json'
const API = 'https://www.googleapis.com/drive/v3/files'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files'

interface TokenResponse {
  access_token?: string
  expires_in?: number
  error?: string
}
interface TokenClient {
  requestAccessToken(o?: { prompt?: string }): void
  callback: (r: TokenResponse) => void
}
interface Gis {
  accounts: {
    oauth2: {
      initTokenClient(o: { client_id: string; scope: string; callback: (r: TokenResponse) => void; error_callback?: (e: unknown) => void }): TokenClient
      revoke(token: string, done?: () => void): void
    }
  }
}

let gis: Promise<Gis> | null = null
function loadGis(): Promise<Gis> {
  gis ??= new Promise<Gis>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => resolve((window as unknown as { google: Gis }).google)
    s.onerror = () => {
      gis = null
      reject(new Error('gis'))
    }
    document.head.appendChild(s)
  })
  return gis
}

export function useDrive() {
  const clientId = useRuntimeConfig().public.googleClientId as string
  const token = useState<string | null>('drive-token', () => null)
  const expires = useState('drive-exp', () => 0)
  const enabled = !!clientId

  async function signIn(): Promise<void> {
    const g = await loadGis()
    const r = await new Promise<TokenResponse>((resolve, reject) => {
      const c = g.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: resolve,
        error_callback: reject,
      })
      c.requestAccessToken({ prompt: token.value ? '' : 'consent' })
    })
    if (!r.access_token) throw new Error(r.error || 'auth')
    token.value = r.access_token
    expires.value = Date.now() + (r.expires_in ?? 3600) * 1000 - 60_000
  }

  async function auth(): Promise<string> {
    if (!token.value || Date.now() > expires.value) await signIn()
    return token.value!
  }

  async function call(url: string, init: RequestInit = {}): Promise<Response> {
    const t = await auth()
    const res = await fetch(url, { ...init, headers: { ...(init.headers || {}), Authorization: `Bearer ${t}` } })
    if (!res.ok) throw new Error(`drive ${res.status}`)
    return res
  }

  async function findId(): Promise<string | null> {
    const q = encodeURIComponent(`name='${FILE}' and trashed=false`)
    const res = await call(`${API}?spaces=appDataFolder&q=${q}&fields=files(id)&pageSize=1`)
    const data = (await res.json()) as { files?: { id: string }[] }
    return data.files?.[0]?.id ?? null
  }

  async function save(data: unknown): Promise<void> {
    const body = JSON.stringify(data)
    const id = await findId()
    if (id) {
      await call(`${UPLOAD}/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body })
      return
    }
    const boundary = `rm${Math.random().toString(36).slice(2)}`
    const meta = JSON.stringify({ name: FILE, parents: ['appDataFolder'], mimeType: 'application/json' })
    const multipart =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`
    await call(`${UPLOAD}?uploadType=multipart`, {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body: multipart,
    })
  }

  /** The stored JSON, or null when nothing has been saved yet. */
  async function load(): Promise<unknown> {
    const id = await findId()
    if (!id) return null
    const res = await call(`${API}/${id}?alt=media`)
    return res.json()
  }

  async function signOut(): Promise<void> {
    const t = token.value
    token.value = null
    expires.value = 0
    if (t) (await loadGis()).accounts.oauth2.revoke(t)
  }

  return { enabled, signedIn: computed(() => !!token.value), signIn, save, load, signOut }
}
