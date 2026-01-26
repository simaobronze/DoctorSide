import type { Doctor, Exercise, Patient, Plan, PlanExercise } from '../types'

const API_URL = import.meta.env.VITE_STRAPI_API_URL
const API_TOKEN = import.meta.env.VITE_STRAPI_API_TOKEN

interface StrapiResponse<T> {
  data: T | T[]
  meta?: Record<string, unknown>
}

class StrapiService {
  constructor() {
    if (API_URL) {
      // console.log(`[Strapi] Connected to: ${API_URL}`)
    } else {
      console.error('[Strapi] No VITE_STRAPI_URL configured')
    }
  }

  // Search doctors by email
  async findDoctorByEmail(email: string): Promise<Doctor | null> {
    try {
      const doctors = await this.fetchFromStrapi<Doctor[]>(
        `/doctors?filters[email][$eq]=${encodeURIComponent(email)}&populate=*`,
      )
      if (Array.isArray(doctors) && doctors.length > 0) {
        return doctors[0]
      }
      return null
    } catch (error) {
      console.error('Error searching doctor by email:', error)
      return null
    }
  }

  // Fetch all patients for a doctor
  async getAllPatientsByDoctor(doctor: Doctor): Promise<Patient[]> {
    try {
      let endpoint = `/patients?populate=*`
      const id = doctor.documentId
      if (id) {
        endpoint = `/patients?filters[doctorId][documentId][$eq]=${encodeURIComponent(id)}&populate=*`
      }
      const patients = await this.fetchFromStrapi<Patient[]>(endpoint)
      return Array.isArray(patients) ? patients : []
    } catch (error) {
      console.error('Error fetching patients:', error)
      throw error
    }
  }

  // Fetch all plans for a doctor
  async getAllPlansByDoctor(doctor: Doctor): Promise<Plan[]> {
    try {
      if (typeof doctor.id !== 'number' || !doctor.id) {
        return []
      }
      // Build filter query for all plan IDs
      const filter = `filters[doctorId][id][$eq]=${encodeURIComponent(doctor.id)}`

      const endpoint = `/plans?${filter}&populate=*`
      const plans = await this.fetchFromStrapi<Plan[]>(endpoint)
      return Array.isArray(plans) ? plans : []
    } catch (error) {
      console.error('Error fetching plans:', error)
      throw error
    }
  }

  // Fetch all plans for a doctor's patients
  async getAllPlansByDoctorPatient(doctor: Doctor): Promise<Plan[]> {
    try {
      if (!Array.isArray(doctor.patientId) || doctor.patientId.length === 0) {
        return []
      }
      // Build filter query for all patient IDs
      const patientIds = (doctor.patientId as Array<{ id: string } | string>).map((item) =>
        typeof item === 'object' && item !== null && 'id' in item ? item.id : item,
      )
      const filter = patientIds
        .map((id, idx) => `filters[patientId][id][$in][${idx}]=${encodeURIComponent(id)}`)
        .join('&')
      const endpoint = `/plans?${filter}&populate=*`
      const plans = await this.fetchFromStrapi<Plan[]>(endpoint)
      return Array.isArray(plans) ? plans : []
    } catch (error) {
      console.error('Error fetching plans:', error)
      throw error
    }
  }

  async getExerciseByPlanExercise(planExercise: PlanExercise): Promise<Exercise[]> {
    try {
      if (!planExercise.id || planExercise.id.length === 0) {
        return []
      }
      // Build filter query for all plan_exercise IDs
      const filter = `filters[plan_exerciseId][$eq]=${planExercise.id}`
      const endpoint = `/exercises?${filter}&populate=*`
      const exercises = await this.fetchFromStrapi<Exercise[]>(endpoint)
      return Array.isArray(exercises) ? exercises : []
    } catch (error) {
      console.error('Error fetching plan exercises:', error)
      throw error
    }
  }

  // Fetch plan by document ID
  async getPlanByDocumentId(documentId: string): Promise<Plan> {
    try {
      const plan = await this.fetchFromStrapi<Plan>(`/plans/${documentId}?populate=*`)
      return plan
    } catch (error) {
      console.error('Error fetching plans:', error)
      throw error
    }
  }

  // Fetch exercise by document ID
  async getExerciseByDocumentId(documentId: string): Promise<Exercise> {
    try {
      const exercise = await this.fetchFromStrapi<Exercise>(`/exercises/${documentId}?populate=*`)
      return exercise
    } catch (error) {
      console.error('Error fetching plans:', error)
      throw error
    }
  }

  private async fetchFromStrapi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!API_URL) {
      throw new Error('Strapi URL not configured')
    }
    // Ensure headers is always a plain object
    const baseHeaders: Record<string, string> =
      options.headers && !(options.headers instanceof Headers)
        ? { ...(options.headers as Record<string, string>) }
        : {}
    const headers: Record<string, string> = {
      ...baseHeaders,
      ...(API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {}),
    }
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })
    if (!response.ok) {
      throw new Error(`Strapi request failed: ${response.statusText}`)
    }
    const data: StrapiResponse<T> = await response.json()

    console.log('Strapi response endpoint & data:', endpoint, data) // Debug log

    return Array.isArray(data.data) ? (data.data as T) : data.data
  }

  async updateDoctor(doctor: Doctor): Promise<Doctor> {
    try {
      const updateDoctor = {
        data: {
          name: doctor.name,
          email: doctor.email,
          specialization: doctor.specialization,
          age: doctor.age,
          phone: doctor.phone,
          address: doctor.address,
        },
      }
      const data = await this.fetchFromStrapi<Doctor>(`/doctors/${doctor.documentId}?populate=*`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateDoctor),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error updating doctor:', error)
      throw error
    }
  }

  async addPatient(patient: Omit<Patient, 'id'>): Promise<Patient> {
    try {
      const data = await this.fetchFromStrapi<Patient>('/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patient),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error adding patient:', error)
      throw error
    }
  }

  async updatePatient(id: string, patient: Partial<Patient>): Promise<Patient> {
    try {
      const data = await this.fetchFromStrapi<Patient>(`/patients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patient),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error updating patient:', error)
      throw error
    }
  }

  async deletePatient(id: string): Promise<void> {
    try {
      await this.fetchFromStrapi<void>(`/patients/${id}`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('Error deleting patient:', error)
      throw error
    }
  }

  // Exercises methods
  async addExercise(exercise: Omit<Exercise, 'id'>): Promise<Exercise> {
    try {
      const data = await this.fetchFromStrapi<Exercise>('/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exercise),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error adding exercise:', error)
      throw error
    }
  }

  async updateExercise(id: string, exercise: Partial<Exercise>): Promise<Exercise> {
    try {
      const data = await this.fetchFromStrapi<Exercise>(`/exercises/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exercise),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error updating exercise:', error)
      throw error
    }
  }

  async deleteExercise(id: string): Promise<void> {
    try {
      await this.fetchFromStrapi<void>(`/exercises/${id}`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('Error deleting exercise:', error)
      throw error
    }
  }

  async addPlan(plan: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>): Promise<Plan> {
    try {
      const data = await this.fetchFromStrapi<Plan>('/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error adding plan:', error)
      throw error
    }
  }

  async updatePlan(id: string, plan: Partial<Plan>): Promise<Plan> {
    try {
      const data = await this.fetchFromStrapi<Plan>(`/plans/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan),
      })
      return Array.isArray(data) ? data[0] : data
    } catch (error) {
      console.error('Error updating plan:', error)
      throw error
    }
  }

  async deletePlan(id: string): Promise<void> {
    try {
      await this.fetchFromStrapi<void>(`/plans/${id}`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('Error deleting plan:', error)
      throw error
    }
  }

  // Helper to extract media URLs from Strapi response attributes
  static getStrapiMediaUrl(media: { url?: string } | string | null | undefined): string | null {
    if (!media) return null
    if (typeof media === 'string') return media
    if (media.url)
      return media.url.startsWith('http')
        ? media.url
        : `${import.meta.env.VITE_STRAPI_URL}${media.url}`
    return null
  }
}

export const strapiService = new StrapiService()
