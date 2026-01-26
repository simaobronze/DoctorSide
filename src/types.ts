export interface Doctor {
  id: string
  documentId: string
  name: string
  email: string
  phone?: string
  address?: string
  photo?: object | string
  specialization: string
  age: number
  createdAt: string
  updatedAt: string
  publishedAt: string
  patientId: string[]
  exerciseId: string[]
  planId: string[]
}

export interface Patient {
  id: string
  documentId: string
  doctorId: string
  doctor?: Doctor
  name: string
  email: string
  phone?: string
  address?: string
  photo?: object | string
  snsId: string
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface Exercise {
  id: string
  documentId: string
  doctorId: string
  doctor?: Doctor
  name: string
  description: string
  jsonData?: Record<string, unknown>
}

export interface PlanExercise {
  id: string
  planId: string
  exerciseId: string
  documentId?: string
  sets: number
  repetitions: number
  duration: number
  exercise?: Exercise
}

export interface Plan {
  id: string
  documentId: string
  doctorId: string
  doctor?: Doctor
  patientId: string | Patient
  patient?: Patient
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  score: number
  rating: number
  videoUrl?: object | string
  imageUrl?: object | string
  createdAt: Date
  updatedAt: Date
  plan_exerciseId: PlanExercise[]
}

export interface SortOption {
  label: string
  value: string
}
