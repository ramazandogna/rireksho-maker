import { emptyProfile, parseProfile, type Profile, type RirekishoStyle } from '~/lib/model'

const KEY = 'rm_profile_v1'
const STYLE_KEY = 'rm_style'

/**
 * The single shared profile. Lives in memory, autosaves to localStorage and
 * can be replaced from a JSON file or Google Drive (both parsed by the schema).
 */
export function useProfile() {
  const profile = useState<Profile>('profile', emptyProfile)
  const style = useState<RirekishoStyle>('style', () => 'jis')
  const hydrated = useState('profile-hydrated', () => false)

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    try {
      const saved = parseProfile(JSON.parse(localStorage.getItem(KEY) || 'null'))
      if (saved) profile.value = saved
      const s = localStorage.getItem(STYLE_KEY)
      if (s === 'jis' || s === 'foreign' || s === 'parttime') style.value = s
    } catch {
      /* private mode or corrupt data: start empty */
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    watch(
      profile,
      (v) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          try {
            localStorage.setItem(KEY, JSON.stringify(v))
          } catch {
            /* quota or private mode: autosave is best effort */
          }
        }, 400)
      },
      { deep: true },
    )
    watch(style, (v) => {
      try {
        localStorage.setItem(STYLE_KEY, v)
      } catch {
        /* ignore */
      }
    })
  }

  function replace(data: unknown): boolean {
    const p = parseProfile(data)
    if (!p) return false
    profile.value = p
    return true
  }

  function reset(): void {
    profile.value = emptyProfile()
  }

  return { profile, style, replace, reset }
}
