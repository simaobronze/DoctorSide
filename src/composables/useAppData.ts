import { ref } from 'vue'
import { strapiService } from '../api/strapiService'
import type { Doctor, Exercise, Patient, Plan } from '../types'
import { useAuth } from './useAuth'

// Reactive references - initialized from Strapi service
const doctor = ref<Doctor | null>(null)
const patients = ref<Patient[]>([])
const exercises = ref<Exercise[]>([])
const plans = ref<Plan[]>([])

// Load initial data
export async function initializeData() {
  try {
    const { getCurrentDoctor } = useAuth()
    const currentDoctor = getCurrentDoctor()

    if (!currentDoctor) {
      doctor.value = null
      patients.value = []
      plans.value = []
      exercises.value = []
      return
    }

    doctor.value = currentDoctor
    patients.value = await strapiService.getAllPatientsByDoctor(currentDoctor)

    // 2. Plans directly associated with the doctor
    const doctorPlans = await strapiService.getAllPlansByDoctor(currentDoctor)
    // 3. Plans associated with the patients of this doctor
    const patientPlans = await strapiService.getAllPlansByDoctorPatient(currentDoctor)

    // Combine plans, avoiding duplicates by id
    const combinedPlansMap = new Map<string, Plan>()
    ;[...doctorPlans, ...patientPlans].forEach((plan) => {
      if (!combinedPlansMap.has(plan.id)) {
        combinedPlansMap.set(plan.id, plan)
      }
    })
    plans.value = Array.from(combinedPlansMap.values())

    // For each plan, get plan exercises details and attach to plan
    for (const plan of plans.value) {
      for (const planExercise of plan.plan_exerciseId) {
        const exercisesForPlanExercise = await strapiService.getExerciseByPlanExercise(planExercise)
        const exerciseToAdd = exercisesForPlanExercise[0]
        if (exerciseToAdd && !exercises.value.some((e) => e.id === exerciseToAdd.id)) {
          exercises.value.push(exerciseToAdd)
        }
        planExercise.exercise = exercisesForPlanExercise[0]
      }

      console.log('Loaded plan:', plan)
    }
  } catch (error) {
    console.error('Error initializing data:', error)
  }
}

export function useAppData() {
  // Doctor
  const getDoctor = () => doctor.value
  const updateDoctor = async (updatedDoctor: Doctor) => {
    const result = await strapiService.updateDoctor(updatedDoctor)
    doctor.value = result
  }

  // Patients
  // Return all patients loaded in initializeData (already filtered by doctor)
  const getPatients = () => patients.value
  const getPatient = (id: string) => patients.value.find((p) => p.documentId === id)
  const addPatient = async (patient: Omit<Patient, 'id'>) => {
    const newPatient = await strapiService.addPatient(patient)
    patients.value.push(newPatient)
    return newPatient
  }
  const updatePatient = async (id: string, updatedPatient: Partial<Patient>) => {
    const result = await strapiService.updatePatient(id, updatedPatient)
    const index = patients.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      patients.value[index] = result
    }
  }
  const deletePatient = async (id: string) => {
    await strapiService.deletePatient(id)
    patients.value = patients.value.filter((p) => p.id !== id)
  }
  const selectedPatient = ref<Patient | null>(null)
  const setSelectedPatient = (patient: Patient | null) => {
    selectedPatient.value = patient
  }

  // Exercises
  const getExercises = () => exercises.value
  const getExercise = (id: string) => exercises.value.find((e) => e.documentId === id)
  const addExercise = async (exercise: Omit<Exercise, 'id'>) => {
    const newExercise = await strapiService.addExercise(exercise)
    exercises.value.push(newExercise)
    return newExercise
  }
  const updateExercise = async (id: string, updatedExercise: Partial<Exercise>) => {
    const result = await strapiService.updateExercise(id, updatedExercise)
    const index = exercises.value.findIndex((e) => e.id === id)
    if (index !== -1) {
      exercises.value[index] = result
    }
  }
  const deleteExercise = async (id: string) => {
    await strapiService.deleteExercise(id)
    exercises.value = exercises.value.filter((e) => e.id !== id)
  }
  const selectedExercise = ref<Exercise | null>(null)
  const setSelectedExercise = (exercise: Exercise | null) => {
    selectedExercise.value = exercise
  }

  // Plans
  const getPlans = () => plans.value
  const getPlan = async (id: string) => {
    const plan = plans.value.find((p) => p.documentId === id)
    if (plan) return plan
    // Try to fetch by document id if not found locally
    const fetchedPlan = await strapiService.getPlanByDocumentId(id)
    return fetchedPlan
  }
  const addPlan = async (plan: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPlan = await strapiService.addPlan(plan)
    plans.value.push(newPlan)
    return newPlan
  }
  const updatePlan = async (id: string, updatedPlan: Partial<Plan>) => {
    const result = await strapiService.updatePlan(id, updatedPlan)
    const index = plans.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      plans.value[index] = result
    }
  }
  const deletePlan = async (id: string) => {
    await strapiService.deletePlan(id)
    plans.value = plans.value.filter((p) => p.id !== id)
  }
  const selectedPlan = ref<Plan | null>(null)
  const setSelectedPlan = (plan: Plan | null) => {
    selectedPlan.value = plan
  }

  return {
    // Doctor
    getDoctor,
    updateDoctor,
    // Patients
    getPatients,
    getPatient,
    addPatient,
    updatePatient,
    deletePatient,
    selectedPatient,
    setSelectedPatient,
    // Exercises
    getExercises,
    getExercise,
    addExercise,
    updateExercise,
    deleteExercise,
    selectedExercise,
    setSelectedExercise,
    // Plans
    getPlans,
    getPlan,
    addPlan,
    updatePlan,
    deletePlan,
    selectedPlan,
    setSelectedPlan,
  }
}
