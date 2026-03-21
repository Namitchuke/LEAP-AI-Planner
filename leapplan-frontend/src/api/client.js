import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

/**
 * Generate a new study abroad plan from a student profile.
 * @param {Object} profileData - The full form data from the multi-step form
 * @returns {Promise<{plan_id: string, html: string, top_countries: string[]}>}
 */
export async function generatePlan(profileData) {
  const response = await api.post('/generate-plan', profileData)
  return response.data
}

/**
 * List all previously generated plans.
 * @returns {Promise<Array<{plan_id: string, student_name: string, top_countries: string[], created_at: string}>>}
 */
export async function listPlans() {
  const response = await api.get('/plans')
  return response.data
}

/**
 * Get a specific plan by ID.
 * @param {string} id - The plan ID
 * @returns {Promise<{plan_id: string, student_name: string, html: string, top_countries: string[], created_at: string}>}
 */
export async function getPlan(id) {
  const response = await api.get(`/plans/${id}`)
  return response.data
}

/**
 * Delete a plan by ID.
 * @param {string} id - The plan ID
 * @returns {Promise<{success: boolean, plan_id: string}>}
 */
export async function deletePlan(id) {
  const response = await api.delete(`/plans/${id}`)
  return response.data
}

export default api
