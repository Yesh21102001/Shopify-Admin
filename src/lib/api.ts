import axios from 'axios'

// ─── Real HTTP client ─────────────────────────────────────────────────────────

const http = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('adminToken')
    if (token) config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (error) => {
    if (typeof window !== 'undefined') {
      const status = error.response?.status
      if (status === 401 || status === 403) {
        localStorage.removeItem('adminToken')
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// Wrap list response — attaches .total/.count to array for pagination compat
async function wrapList(promise: Promise<any>) {
  const res = await promise
  const items: any = Array.isArray(res.data.data) ? [...res.data.data] : []
  items.total = res.data.pagination?.total ?? items.length
  items.count = items.total
  return { data: items }
}

// Wrap single-item response
async function wrap(promise: Promise<any>) {
  const res = await promise
  return { data: res.data.data }
}

// Stub — for sections without a backend yet
const stub = (data: any) => Promise.resolve({ data })

// ── Auth ──────────────────────────────────────────────────────────────────────

export const adminLogin = (creds: { email: string; password: string }) =>
  wrap(http.post('/auth/login', creds))

// ── Analytics ─────────────────────────────────────────────────────────────────

export const getAnalyticsOverview = () => wrap(http.get('/analytics'))
export const getRevenueData = () => wrap(http.get('/analytics/revenue?period=12m'))
export const getTopProducts = () => wrap(http.get('/analytics/top-products'))

// ── Products ──────────────────────────────────────────────────────────────────

export const getProducts = (params?: any) => wrapList(http.get('/products', { params }))
export const getProduct = (id: string) => wrap(http.get('/products/' + id))
export const createProduct = (data: any) => wrap(http.post('/products', data))
export const updateProduct = (id: string, data: any) => wrap(http.put('/products/' + id, data))
export const deleteProduct = (id: string) => wrap(http.delete('/products/' + id))

// ── Collections ───────────────────────────────────────────────────────────────

export const getCollections = (params?: any) => wrapList(http.get('/collections', { params }))
export const getCollection = (id: string) => wrap(http.get('/collections/' + id))
export const createCollection = (data: any) => wrap(http.post('/collections', data))
export const updateCollection = (id: string, data: any) => wrap(http.put('/collections/' + id, data))
export const deleteCollection = (id: string) => wrap(http.delete('/collections/' + id))

// ── Orders ────────────────────────────────────────────────────────────────────

export const getOrders = (params?: any) => wrapList(http.get('/orders', { params }))
export const getOrder = (id: string) => wrap(http.get('/orders/' + id))
export const updateOrderStatus = (id: string, data: any) => wrap(http.put('/orders/' + id, data))
export const deleteOrder = (id: string) => wrap(http.delete('/orders/' + id))

// ── Customers (users with role=user) ──────────────────────────────────────────

export const getCustomers = (params?: any) =>
  wrapList(http.get('/users', { params: { ...params, role: 'user' } }))
export const getCustomer = (id: string) => wrap(http.get('/users/' + id))
export const updateCustomer = (id: string, data: any) => wrap(http.put('/users/' + id, data))
export const deleteCustomer = (id: string) => wrap(http.delete('/users/' + id))

// ── Discounts ─────────────────────────────────────────────────────────────────

export const getDiscounts = (params?: any) => wrapList(http.get('/discounts', { params }))
export const createDiscount = (data: any) => wrap(http.post('/discounts', data))
export const updateDiscount = (id: string, data: any) => wrap(http.put('/discounts/' + id, data))
export const deleteDiscount = (id: string) => wrap(http.delete('/discounts/' + id))

// ── Blog posts ────────────────────────────────────────────────────────────────
// Backend [slug] handler accepts both MongoDB _id and slug

export const getBlogPosts = (params?: any) => wrapList(http.get('/blog', { params }))
export const getBlogPost = (id: string) => wrap(http.get('/blog/' + id))
export const createBlogPost = (data: any) => wrap(http.post('/blog', data))
export const updateBlogPost = (id: string, data: any) => wrap(http.put('/blog/' + id, data))
export const deleteBlogPost = (id: string) => wrap(http.delete('/blog/' + id))

// ── CMS Pages (reuses blog backend) ──────────────────────────────────────────

export const getCmsPages = (params?: any) => wrapList(http.get('/blog', { params }))
export const getCmsPage = (id: string) => wrap(http.get('/blog/' + id))
export const createCmsPage = (data: any) => wrap(http.post('/blog', data))
export const updateCmsPage = (id: string, data: any) => wrap(http.put('/blog/' + id, data))
export const deleteCmsPage = (id: string) => wrap(http.delete('/blog/' + id))

// ── Inventory ─────────────────────────────────────────────────────────────────

export const getInventory = (params?: any) => wrapList(http.get('/inventory', { params }))
export const updateInventoryItem = (id: string, data: any) => wrap(http.put('/inventory/' + id, data))

// ── Sections with no backend yet — return empty stubs ────────────────────────

export const getDraftOrders = () => stub([])
export const deleteDraftOrder = (_id: string) => stub({ message: 'Deleted' })
export const getAbandonedCheckouts = () => stub([])
export const getGiftCards = () => stub([])
export const createGiftCard = (_data: any) => stub({})
export const updateGiftCard = (_id: string, _data: any) => stub({})
export const getFiles = () => stub([])
export const getFinanceOverview = () =>
  stub({ totalRevenue: 0, pendingPayouts: 0, lastPayout: null, transactions: [] })
export const getMarketingCampaigns = () => stub([])
export const getReports = () => stub([])

export default http
