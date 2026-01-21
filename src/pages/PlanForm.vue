<template>
  <div class="mx-auto">
    <div class="page-header"> 
      <h1 class="title">
        {{ isEditing ? 'Edit Plan' : 'Add New Plan' }}
      </h1>
    </div>

    <form
      @submit.prevent="handleSubmit"
      class="form-container large-gap"
    >
      <h2 class="section-title">Plan Details</h2>

      <div class="form-group">
        <label class="form-label">Title <span class="required">*</span></label>
        <input
          v-model="formData.title"
          type="text"
          required
          class="form-input"
          placeholder="Enter plan title (e.g., Post-Surgery Recovery, Core Stability)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Description <span class="required">*</span></label>
        <textarea
          v-model="formData.description"
          rows="4"
          required
          class="form-textarea"
          placeholder="Describe the overall goal and duration of the plan."
        ></textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Difficulty <span class="required">*</span></label>
        <select
          v-model="formData.difficulty"
          required
          class="form-input"
        >
          <option value="" disabled>Select Plan Difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Video URL</label>
        <input
          v-model="formData.videoUrl"
          type="url"
          class="form-input"
          placeholder="Optional video link for the plan"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Image URL</label>
        <input
          v-model="formData.imageUrl"
          type="url"
          class="form-input"
          placeholder="Optional image link for the plan"
        />
      </div>
      
      <div class="divider"></div>

      <h2 class="section-title">Assign Patient</h2>

      <div class="form-group">
        <label class="form-label">Patient <span class="required">*</span></label>
        <select
          v-model="formData.patientId"
          required
          class="form-input"
        >
          <option value="" disabled>Select a Patient</option>
          <option 
            v-for="patient in availablePatients" 
            :key="patient.id" 
            :value="patient.id"
          >
            {{ patient.name }} (ID: {{ patient.snsId }})
          </option>
        </select>
        <p v-if="!availablePatients.length" class="text-muted error">
            No patients available. Please add a patient first.
        </p>
      </div>

      <div class="divider"></div>

      <h2 class="section-title">Assigned Exercises ({{ formData.exercises.length }})</h2>

      <div class="exercises-list stack">
        <div 
          v-for="(planExercise, index) in formData.exercises" 
          :key="index" 
          class="exercise-item card"
        >
          <button type="button" @click="removeExercise(index)" class="btn-remove-icon" aria-label="Remove exercise">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>

          <div class="exercise-header">
             <h3 class="exercise-item-title">Exercise #{{ index + 1 }}</h3>
          </div>

          <div class="form-group">
            <label class="form-label">Exercise Name <span class="required">*</span></label>
            <select
              v-model="planExercise.exerciseId"
              required
              class="form-input"
            >
              <option value="" disabled>Select an Exercise</option>
              <option 
                v-for="exercise in availableExercises" 
                :key="exercise.id" 
                :value="exercise.id"
              >
                {{ exercise.name }} ({{ (exercise.jsonData as any)?.difficulty || 'N/A' }})
              </option>
            </select>
          </div>
          
          <div class="row-group">
            <div class="form-group">
              <label class="form-label">Sets <span class="required">*</span></label>
              <input v-model.number="planExercise.sets" type="number" required min="1" class="form-input" placeholder="Sets">
            </div>
            <div class="form-group">
              <label class="form-label">Reps <span class="required">*</span></label>
              <input v-model.number="planExercise.repetitions" type="number" required min="1" class="form-input" placeholder="Reps">
            </div>
            <div class="form-group">
              <label class="form-label">Duration (min)</label>
              <input v-model.number="planExercise.duration" type="number" min="0" class="form-input" placeholder="Duration">
            </div>
          </div>
        </div>
      </div>
      
      <button type="button" @click="addExerciseSlot" class="btn btn-add">
        + Add Exercise Slot
      </button>

      <div class="divider"></div>

      <div class="form-actions">
        <button
          type="button"
          @click="router.push('/app/plans')"
          class="btn btn-cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="btn btn-primary"
        >
          {{ isEditing ? 'Update Plan' : 'Add Plan' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppData } from '../composables/useAppData' 
import type { Plan, PlanExercise } from '../types' 

const router = useRouter()
const route = useRoute()
const { getPlan, addPlan, updatePlan, getPatients, getExercises, getDoctor } = useAppData()

const isEditing = computed(() => !!route.params.id)

// Type of the data used in the form (omitting server-generated/internal fields)
type EditablePlan = Omit<Plan, 'id' | 'createdAt' | 'updatedAt' | 'doctor' | 'patient' | 'score' | 'rating'>

// Data from composable
const availablePatients = getPatients()
const availableExercises = getExercises()

// --- Plan Data Structure ---
const emptyPlanExercise: PlanExercise = {
    exerciseId: '',
    sets: 3,
    repetitions: 10,
    duration: 0,
}

const initialFormState: EditablePlan = {
    doctorId: getDoctor()?.id || '',
    patientId: '',
    title: '',
    description: '',
    difficulty: '' as any,
    exercises: [Object.assign({}, emptyPlanExercise)], 
    videoUrl: '',
    imageUrl: '',
}

const formData = ref<EditablePlan>(initialFormState)

// --- Dynamic Exercise Slot Management ---

const addExerciseSlot = () => {
    (formData.value.exercises as PlanExercise[]).push(Object.assign({}, emptyPlanExercise))
}

const removeExercise = (index: number) => {
    (formData.value.exercises as PlanExercise[]).splice(index, 1)
}


// --- Component Lifecycle & Data Loading ---

onMounted(() => {
  if (isEditing.value && route.params.id) {
    const plan = getPlan(route.params.id as string)
    if (plan) {
      // Deconstruct the plan, omitting server/internal fields
      const { id, createdAt, updatedAt, doctor, patient, score, rating, ...editableData } = plan
      formData.value = editableData as EditablePlan 
    }
  } else if (!formData.value.doctorId) {
    formData.value.doctorId = getDoctor()?.id || '0'
  }
})

// --- Form Submission (Corrected) ---

const handleSubmit = async () => {
  const data = formData.value as EditablePlan

  // Simple Validation
  if (!data.title || !data.description || !data.difficulty || !data.patientId || data.exercises.length === 0) {
      alert("Please fill in all required plan details and assign at least one exercise.")
      return
  }
  if (data.exercises.some(e => !e.exerciseId || !e.sets || !e.repetitions)) {
       alert("All assigned exercises must have a Name, Sets, and Repetitions defined.")
      return
  }

  // Define the structure for submission, including required default values
  const submissionData = {
    ...data,
    // FIX: Provide default values for score and rating, as they are required by addPlan's signature
    score: 0,
    rating: 0,
  }

  // Define the exact type expected by addPlan (Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>)
  type FinalPlanSubmit = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;


  try {
    if (isEditing.value && route.params.id) {
      // UPDATE: Pass Partial<Plan>
      await updatePlan(route.params.id as string, submissionData as Partial<Plan>) 
    } else {
      // ADD: Pass the exact FinalPlanSubmit type
      await addPlan(submissionData as FinalPlanSubmit) 
    }
    
    router.push('/app/plans')

  } catch (error) {
    console.error("Submission error:", error)
    alert("An error occurred while saving the plan.")
  }
}
</script>

<style scoped>
/* Estilos CSS (Sin cambios) */

.mx-auto {
  max-width: 760px; 
  margin: 0 auto;
  padding: 32px 16px;
}
@media (min-width: 768px) {
  .mx-auto {
    padding: 32px 24px;
  }
}

.page-header {
  margin-bottom: 32px;
  text-align: center; 
  display:block;
}

.title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #0f172a; 
  margin: 0;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  border-radius: 0.5rem;
  border: 1px solid #eef2f6;
  background: #fff; 
  padding: 24px;
  box-shadow: 0 1px 2px rgba(2, 6, 23, 0.04);
}

.form-container.large-gap {
    gap: 40px; 
}

.section-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #0284c7; 
    border-bottom: 1px solid #eef2f6;
    padding-bottom: 8px;
    margin: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333; 
  margin-bottom: 8px;
}

.required {
    color: #ef4444; 
    font-weight: 600;
    margin-left: 2px;
}

.form-input,
.form-textarea {
  display: block;
  width: 100%;
  border-radius: 0.5rem;
  border: 1px solid #e6e9ee;
  padding: 8px 12px;
  color: #0f172a; 
  background: #ffffff; 
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
  font-size: 0.875rem;
}

.form-textarea {
  min-height: 80px;
  resize: vertical;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
}

.divider {
    height: 1px;
    background-color: #eef2f6;
    margin: 10px 0;
}

.exercises-list.stack {
    gap: 1.5rem; 
}

.exercise-item {
    padding: 18px;
    border: 1px solid #bfdbfe; 
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.05);
    position: relative; 
}

.exercise-header {
    display: flex;
    justify-content: flex-start; 
    align-items: center;
    margin-bottom: 1rem;
}

.exercise-item-title {
    font-size: 1rem;
    font-weight: 700;
    margin: 0;
    color: #0f172a;
}

.row-group {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 1rem;
}

.btn-remove-icon {
    position: absolute;
    top: 10px; 
    right: 10px; 
    width: 28px;
    height: 28px;
    padding: 0;
    background: #fecaca; 
    color: #b91c1c; 
    border: none;
    border-radius: 50%; 
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.15s, transform 0.15s;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.btn-remove-icon:hover {
    background: #fca5a5;
    transform: scale(1.05);
}

.btn-add {
    background: #dbeafe;
    color: #1e40af;
    border: 1px dashed #bfdbfe;
    padding: 10px 15px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.15s;
    margin-top: 10px;
}
.btn-add:hover {
    background: #bfdbfe;
}

.form-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #eef2f6;
}

.btn {
  flex: 1;
  border-radius: 0.5rem;
  padding: 12px 16px;
  text-align: center;
  font-size: 0.875rem;
  font-weight: 500;
  outline: none;
  border: none;
  transition: background-color 0.15s;
  cursor: pointer;
}

.btn-cancel {
  border: 1px solid #e6e9ee;
  color: #333;
  background: transparent;
}

.btn-cancel:hover {
  background: #f8fafc;
}

.btn-primary {
  background: #2563eb;
  color: #fff;
}

.btn-primary:hover {
  background: #1e40af;
}

.text-muted.error {
    color: #ef4444;
    font-size: 0.875rem;
}
</style>