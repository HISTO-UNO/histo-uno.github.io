const ACCOUNTS_KEY = 'histo-accounts-v3'
const LOCAL_SESSION_KEY = 'histo-local-session-v3'
const CLOUD_SESSION_KEY = 'histo-cloud-session-v3'

const NEW_ACCOUNT_COUNT_KEY = 'histo-new-account-registrations-v1'

const SUPABASE_URL = String(import.meta.env?.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const SUPABASE_ANON_KEY = String(import.meta.env?.VITE_SUPABASE_ANON_KEY || '')
export const cloudEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

function safeParse(value, fallback) {
  try { return value ? JSON.parse(value) : fallback } catch { return fallback }
}

function readLocalAccounts() {
  return safeParse(localStorage.getItem(ACCOUNTS_KEY), [])
}

function writeLocalAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function derivePasswordHash(password, saltHex) {
  if (!globalThis.crypto?.subtle) throw new Error('Trình duyệt không hỗ trợ mã hóa mật khẩu an toàn. Hãy mở website bằng HTTPS hoặc localhost.')
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map((part) => Number.parseInt(part, 16)))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256)
  return toHex(new Uint8Array(bits))
}

function syntheticEmail(nickname) {
  const normalized = nickname.toLocaleLowerCase('vi').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  const slug = normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'player'
  let hash = 2166136261
  for (const char of nickname.toLocaleLowerCase('vi')) hash = Math.imul(hash ^ char.codePointAt(0), 16777619)
  return `player-${slug}-${(hash >>> 0).toString(36)}@accounts.histo-uno.app`
}

async function supabaseRequest(path, { method = 'GET', body, token, prefer } = {}) {
  const headers = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (prefer) headers.Prefer = prefer
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  const raw = await response.text()
  const payload = raw ? safeParse(raw, raw) : null
  if (!response.ok) {
    const message = payload?.msg || payload?.message || payload?.error_description || payload?.hint || payload?.details || 'Không thể kết nối máy chủ.'
    throw new Error(typeof message === 'string' ? message : 'Không thể kết nối máy chủ.')
  }
  return payload
}

function cacheCloudSession(session, profile) {
  const saved = {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at || Math.floor(Date.now() / 1000) + (session.expires_in || 3600),
    user: session.user,
    profile,
  }
  localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(saved))
  localStorage.removeItem(LOCAL_SESSION_KEY)
  return saved
}

async function getValidCloudSession() {
  const session = safeParse(localStorage.getItem(CLOUD_SESSION_KEY), null)
  if (!session?.access_token || !session?.refresh_token) return null
  if ((session.expires_at || 0) > Math.floor(Date.now() / 1000) + 45) return session
  const refreshed = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST', body: { refresh_token: session.refresh_token },
  })
  return cacheCloudSession(refreshed, session.profile)
}

async function loadCloudProfile(user, nickname, token) {
  const found = await supabaseRequest(`/rest/v1/player_profiles?user_id=eq.${encodeURIComponent(user.id)}&select=*`, { token })
  if (Array.isArray(found) && found.length) return found[0]
  const created = await supabaseRequest('/rest/v1/player_profiles?on_conflict=user_id', {
    method: 'POST', token,
    prefer: 'resolution=merge-duplicates,return=representation',
    body: { user_id: user.id, nickname, score: 0, visits: 0, reading_count: 0, solved_count: 0 },
  })
  return Array.isArray(created) ? created[0] : created
}

export function getInitialAccount() {
  const cloud = safeParse(localStorage.getItem(CLOUD_SESSION_KEY), null)
  if (cloud?.profile && cloud?.access_token) return cloud.profile
  const localId = localStorage.getItem(LOCAL_SESSION_KEY)
  if (!localId) return null
  return readLocalAccounts().find((account) => account.id === localId) || null
}

export async function restoreAccount() {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) return null
    const user = await supabaseRequest('/auth/v1/user', { token: session.access_token })
    const profile = await loadCloudProfile(user, session.profile?.nickname || 'Người chơi', session.access_token)
    cacheCloudSession({ ...session, user }, profile)
    return profile
  }
  const id = localStorage.getItem(LOCAL_SESSION_KEY)
  return id ? readLocalAccounts().find((account) => account.id === id) || null : null
}

export async function createPlayerAccount(nickname, password) {
  const clean = nickname.trim()
  if (clean.length < 3 || clean.length > 24) throw new Error('Nickname cần từ 3 đến 24 ký tự.')
  if (!/^[\p{L}\p{N}_. -]+$/u.test(clean)) throw new Error('Nickname chỉ nên gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.')
  if (password.length < 8) throw new Error('Mật khẩu cần ít nhất 8 ký tự.')

  if (cloudEnabled) {
    const email = syntheticEmail(clean)
    const result = await supabaseRequest('/auth/v1/signup', { method: 'POST', body: { email, password, data: { nickname: clean } } })
    if (!result?.access_token || !result?.user?.id) {
      throw new Error('Máy chủ đang yêu cầu xác nhận email. Hãy tắt xác nhận email trong Supabase Auth để dùng đăng ký nickname không cần email.')
    }
    const profile = await loadCloudProfile(result.user, clean, result.access_token)
    cacheCloudSession(result, profile)
    return profile
  }

  const accounts = readLocalAccounts()
  const duplicate = accounts.some((account) => account.nickname.toLocaleLowerCase('vi') === clean.toLocaleLowerCase('vi'))
  if (duplicate) throw new Error('Nickname này đã được sử dụng trên trình duyệt này.')
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const passwordHash = await derivePasswordHash(password, salt)
  const account = {
    id: makeId(), nickname: clean, salt, passwordHash,
    created_at: new Date().toISOString(), visits: 0, score: 0,
    reading_count: 0, solved_count: 0, reward_keys: [], completed_challenges: [], read_profiles: [],
  }
  accounts.push(account)
  writeLocalAccounts(accounts)
  localStorage.setItem(LOCAL_SESSION_KEY, account.id)
  localStorage.removeItem(CLOUD_SESSION_KEY)
  return account
}

export async function loginPlayerAccount(nickname, password) {
  const clean = nickname.trim()
  if (cloudEnabled) {
    const result = await supabaseRequest('/auth/v1/token?grant_type=password', {
      method: 'POST', body: { email: syntheticEmail(clean), password },
    })
    if (!result?.access_token || !result?.user?.id) throw new Error('Nickname hoặc mật khẩu chưa chính xác.')
    const profile = await loadCloudProfile(result.user, clean, result.access_token)
    cacheCloudSession(result, profile)
    return profile
  }
  const accounts = readLocalAccounts()
  const account = accounts.find((entry) => entry.nickname.toLocaleLowerCase('vi') === clean.toLocaleLowerCase('vi'))
  if (!account) throw new Error('Không tìm thấy nickname này trên trình duyệt hiện tại.')
  if (!account.passwordHash || !account.salt) throw new Error('Tài khoản cũ cần được tạo lại bằng nickname và mật khẩu.')
  const attemptedHash = await derivePasswordHash(password, account.salt)
  if (attemptedHash !== account.passwordHash) throw new Error('Nickname hoặc mật khẩu chưa chính xác.')
  localStorage.setItem(LOCAL_SESSION_KEY, account.id)
  localStorage.removeItem(CLOUD_SESSION_KEY)
  return account
}

export async function signOutPlayer() {
  if (cloudEnabled) {
    const session = await getValidCloudSession().catch(() => null)
    if (session?.access_token) {
      try { await supabaseRequest('/auth/v1/logout', { method: 'POST', token: session.access_token }) } catch { /* local sign-out still applies */ }
    }
  }
  localStorage.removeItem(LOCAL_SESSION_KEY)
  localStorage.removeItem(CLOUD_SESSION_KEY)
}

async function refreshCloudProfile() {
  const session = await getValidCloudSession()
  if (!session) throw new Error('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.')
  const profile = await loadCloudProfile(session.user, session.profile?.nickname || 'Người chơi', session.access_token)
  cacheCloudSession(session, profile)
  return profile
}

export async function recordNewAccountRegistration() {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) throw new Error('Phiên đăng nhập đã hết hạn.')
    await supabaseRequest('/rest/v1/rpc/record_new_account_registration', {
      method: 'POST', token: session.access_token, body: {},
    })
    return refreshCloudProfile()
  }

  const id = localStorage.getItem(LOCAL_SESSION_KEY)
  const accounts = readLocalAccounts()
  const index = accounts.findIndex((account) => account.id === id)
  if (index < 0) return null

  accounts[index] = { ...accounts[index], visits: Number(accounts[index].visits || 0) + 1 }
  writeLocalAccounts(accounts)
  const previous = Number(localStorage.getItem(NEW_ACCOUNT_COUNT_KEY) || 0)
  localStorage.setItem(NEW_ACCOUNT_COUNT_KEY, String(previous + 1))
  return accounts[index]
}

export async function recordSiteVisit() {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) throw new Error('Phiên đăng nhập đã hết hạn.')
    await supabaseRequest('/rest/v1/rpc/record_site_visit', { method: 'POST', token: session.access_token, body: {} })
    return refreshCloudProfile()
  }
  const id = localStorage.getItem(LOCAL_SESSION_KEY)
  const accounts = readLocalAccounts()
  const index = accounts.findIndex((account) => account.id === id)
  if (index < 0) return null
  accounts[index] = { ...accounts[index], visits: Number(accounts[index].visits || 0) + 1 }
  writeLocalAccounts(accounts)
  return accounts[index]
}

export async function awardPlayerPoints(activityKey, activityType, points) {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) throw new Error('Phiên đăng nhập đã hết hạn.')
    await supabaseRequest('/rest/v1/rpc/award_histo_points', {
      method: 'POST', token: session.access_token,
      body: { p_activity_key: activityKey, p_activity_type: activityType, p_points: points },
    })
    return refreshCloudProfile()
  }
  const id = localStorage.getItem(LOCAL_SESSION_KEY)
  const accounts = readLocalAccounts()
  const index = accounts.findIndex((account) => account.id === id)
  if (index < 0) return null
  const account = accounts[index]
  const keys = account.reward_keys || []
  if (keys.includes(activityKey)) return account
  const challengeMatch = activityKey.match(/^challenge:([^:]+):(\d+)$/)
  const readMatch = activityKey.match(/^read:(.+)$/)
  accounts[index] = {
    ...account,
    score: Number(account.score || 0) + points,
    reading_count: Number(account.reading_count || 0) + (activityType === 'read' ? 1 : 0),
    solved_count: Number(account.solved_count || 0) + (activityType === 'challenge' && challengeMatch ? 1 : 0),
    reward_keys: [...keys, activityKey],
    completed_challenges: challengeMatch ? [...new Set([...(account.completed_challenges || []), `${challengeMatch[1]}:${challengeMatch[2]}`])] : (account.completed_challenges || []),
    read_profiles: readMatch ? [...new Set([...(account.read_profiles || []), readMatch[1]])] : (account.read_profiles || []),
  }
  writeLocalAccounts(accounts)
  return accounts[index]
}

export async function fetchSiteStatistics() {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) return { new_account_registrations: 0 }
    const rows = await supabaseRequest('/rest/v1/site_statistics?select=new_account_registrations&id=eq.1', { token: session.access_token })
    return { new_account_registrations: Number(rows?.[0]?.new_account_registrations || 0) }
  }
  return { new_account_registrations: Number(localStorage.getItem(NEW_ACCOUNT_COUNT_KEY) || 0) }
}

export async function fetchLeaderboard() {
  if (cloudEnabled) {
    const session = await getValidCloudSession()
    if (!session) return []
    return supabaseRequest('/rest/v1/player_profiles?select=user_id,nickname,score,visits,reading_count,solved_count,created_at&order=score.desc,solved_count.desc,reading_count.desc&limit=100', { token: session.access_token })
  }
  return readLocalAccounts().sort((a, b) => Number(b.score || 0) - Number(a.score || 0) || Number(b.solved_count || 0) - Number(a.solved_count || 0) || Number(b.reading_count || 0) - Number(a.reading_count || 0))
}

export function getLocalModeNote() {
  return cloudEnabled ? 'Dữ liệu tài khoản, lượt truy cập và điểm được đồng bộ qua Supabase.' : 'Bản hiện tại đang lưu tài khoản và bảng xếp hạng trên trình duyệt này. Muốn cộng dồn giữa nhiều thiết bị cần cấu hình Supabase.'
}
