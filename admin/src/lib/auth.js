const SESSION_KEY = 'aether-staff-session'

export const STAFF_EMAIL = 'admin@pharmacy.com'
export const STAFF_PASSWORD = 'Admin@12345'

export function readStaffSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    if (session?.authenticated === true && session?.email === STAFF_EMAIL) return session
    return null
  } catch {
    return null
  }
}

export function writeStaffSession(email) {
  const session = {
    authenticated: true,
    email,
    loggedInAt: new Date().toISOString(),
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function clearStaffSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function credentialsMatch(email, password) {
  return String(email || '').trim() === STAFF_EMAIL && String(password || '') === STAFF_PASSWORD
}
