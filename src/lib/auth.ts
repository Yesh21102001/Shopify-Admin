export function getAdminToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('adminToken')
}

export function setAdminToken(token: string, user: any) {
  localStorage.setItem('adminToken', token)
  localStorage.setItem('adminUser', JSON.stringify(user))
}

export function clearAdminAuth() {
  localStorage.removeItem('adminToken')
  localStorage.removeItem('adminUser')
}

export function getAdminUser() {
  if (typeof window === 'undefined') return null
  const u = localStorage.getItem('adminUser')
  return u ? JSON.parse(u) : null
}

export function isAuthenticated() {
  return !!getAdminToken()
}
