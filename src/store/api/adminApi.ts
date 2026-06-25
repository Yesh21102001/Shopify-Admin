import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('adminToken')
        if (token) headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ['Product', 'Order', 'Customer', 'Collection', 'Discount', 'Blog', 'Analytics', 'Inventory'],
  endpoints: (builder) => ({

    // ── Products ──────────────────────────────────────────────────────
    getProducts: builder.query<any, any>({
      query: (params) => ({ url: '/products', params }),
      providesTags: ['Product'],
    }),
    getProduct: builder.query<any, string>({
      query: (id) => `/products/${id}`,
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<any, any>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/products/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: builder.mutation<any, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),

    // ── Orders ────────────────────────────────────────────────────────
    getOrders: builder.query<any, any>({
      query: (params) => ({ url: '/orders', params }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query<any, string>({
      query: (id) => `/orders/${id}`,
      providesTags: ['Order'],
    }),
    updateOrderStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({ url: `/orders/${id}`, method: 'PUT', body: { status } }),
      invalidatesTags: ['Order'],
    }),
    deleteOrder: builder.mutation<any, string>({
      query: (id) => ({ url: `/orders/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Order'],
    }),

    // ── Customers ─────────────────────────────────────────────────────
    getCustomers: builder.query<any, any>({
      query: (params) => ({ url: '/users', params }),
      providesTags: ['Customer'],
    }),
    getCustomer: builder.query<any, string>({
      query: (id) => `/users/${id}`,
      providesTags: ['Customer'],
    }),
    updateCustomer: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Customer'],
    }),
    deleteCustomer: builder.mutation<any, string>({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Customer'],
    }),

    // ── Collections ───────────────────────────────────────────────────
    getCollections: builder.query<any, void>({
      query: () => '/collections',
      providesTags: ['Collection'],
    }),
    getCollection: builder.query<any, string>({
      query: (id) => `/collections/${id}`,
      providesTags: ['Collection'],
    }),
    createCollection: builder.mutation<any, any>({
      query: (body) => ({ url: '/collections', method: 'POST', body }),
      invalidatesTags: ['Collection'],
    }),
    updateCollection: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/collections/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Collection'],
    }),
    deleteCollection: builder.mutation<any, string>({
      query: (id) => ({ url: `/collections/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Collection'],
    }),

    // ── Discounts ─────────────────────────────────────────────────────
    getDiscounts: builder.query<any, void>({
      query: () => '/discounts',
      providesTags: ['Discount'],
    }),
    createDiscount: builder.mutation<any, any>({
      query: (body) => ({ url: '/discounts', method: 'POST', body }),
      invalidatesTags: ['Discount'],
    }),
    updateDiscount: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/discounts/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Discount'],
    }),
    deleteDiscount: builder.mutation<any, string>({
      query: (id) => ({ url: `/discounts/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Discount'],
    }),

    // ── Analytics ─────────────────────────────────────────────────────
    getAnalytics: builder.query<any, void>({
      query: () => '/analytics',
      providesTags: ['Analytics'],
    }),
    getRevenue: builder.query<any, void>({
      query: () => '/analytics/revenue',
      providesTags: ['Analytics'],
    }),
    getTopProducts: builder.query<any, void>({
      query: () => '/analytics/top-products',
      providesTags: ['Analytics'],
    }),

    // ── Blog ──────────────────────────────────────────────────────────
    getBlogPosts: builder.query<any, void>({
      query: () => '/blog',
      providesTags: ['Blog'],
    }),
    getBlogPost: builder.query<any, string>({
      query: (id) => `/blog/${id}`,
      providesTags: ['Blog'],
    }),
    createBlogPost: builder.mutation<any, any>({
      query: (body) => ({ url: '/blog', method: 'POST', body }),
      invalidatesTags: ['Blog'],
    }),
    updateBlogPost: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/blog/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Blog'],
    }),
    deleteBlogPost: builder.mutation<any, string>({
      query: (id) => ({ url: `/blog/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Blog'],
    }),
  }),
})

export const {
  // Products
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  // Orders
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
  // Customers
  useGetCustomersQuery,
  useGetCustomerQuery,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  // Collections
  useGetCollectionsQuery,
  useGetCollectionQuery,
  useCreateCollectionMutation,
  useUpdateCollectionMutation,
  useDeleteCollectionMutation,
  // Discounts
  useGetDiscountsQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useDeleteDiscountMutation,
  // Analytics
  useGetAnalyticsQuery,
  useGetRevenueQuery,
  useGetTopProductsQuery,
  // Blog
  useGetBlogPostsQuery,
  useGetBlogPostQuery,
  useCreateBlogPostMutation,
  useUpdateBlogPostMutation,
  useDeleteBlogPostMutation,
} = adminApi
