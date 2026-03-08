import axios from 'axios'

const API_BASE = '/api'

export const recommendAds = async ({ text, topK = 10, categoryFilter = null }) => {
  const response = await axios.post(`${API_BASE}/recommend`, {
    text,
    top_k: topK,
    category_filter: categoryFilter || null,
  })
  return response.data
}

export const getCategories = async () => {
  const response = await axios.get(`${API_BASE}/categories`)
  return response.data
}

export const getStats = async () => {
  const response = await axios.get(`${API_BASE}/stats`)
  return response.data
}

export const checkHealth = async () => {
  const response = await axios.get('/health')
  return response.data
}