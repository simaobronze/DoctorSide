<template>
  <MainLayout>
    <div class="mx-auto">
      <div class="page-header">
        <h1 class="title">
          {{ isEditing ? 'Edit Exercise' : 'Add New Exercise' }}
        </h1>
      </div>

      <form
      @submit.prevent="handleSubmit"
      class="form-container"
    >
      <div class="form-group">
        <label class="form-label">Name <span class="required">*</span></label>
        <input
          v-model="formData.name"
          type="text"
          required
          class="form-input"
          placeholder="Enter exercise name (e.g., Squats, Push-ups)"
        />
      </div>

      <div class="form-group">
        <label class="form-label">Description <span class="required">*</span></label>
        <textarea
          v-model="formData.description"
          rows="4"
          required
          class="form-textarea"
          placeholder="Describe the exercise and its goal."
        ></textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Difficulty <span class="required">*</span></label>
        <select
          v-model="formDifficulty"
          required
          class="form-input"
        >
          <option value="" disabled>Select Difficulty Level</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

      </div>

      <div class="form-group">
        <label class="form-label">Doctor/Owner ID <span class="required">*</span></label>
        <input
          v-model="formData.doctorId"
          type="text"
          required
          class="form-input"
          placeholder="Enter doctor ID (e.g., '0' for global exercises)"
        />
      </div>

      <div class="form-actions">
        <button
          type="button"
          @click="router.push('/app/exercises')"
          class="btn btn-cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="btn btn-primary"
        >
          {{ isEditing ? 'Update Exercise' : 'Add Exercise' }}
        </button>
      </div>
    </form>
  </div>
  </MainLayout>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppData } from '../composables/useAppData'
import MainLayout from '../layouts/MainLayout.vue'
import type { Exercise } from '../types'

const router = useRouter()
const route = useRoute()
const { getExercise, addExercise, updateExercise, getDoctor } = useAppData()

const isEditing = computed(() => !!route.params.id)

interface ExerciseFormData extends Exercise {
    jsonData: { difficulty: string };
}

const initialFormState: ExerciseFormData = {
    id: '',
    doctorId: getDoctor()?.id || '',
    name: '',
    description: '',
    jsonData: { difficulty: '' },
}

const formData = ref<Exercise>(initialFormState)

const formDifficulty = computed({
    get: () => (formData.value.jsonData as any)?.difficulty || '',
    set: (value: string) => {
        if (!formData.value.jsonData) {
            formData.value.jsonData = {} as any;
        }
        (formData.value.jsonData as any).difficulty = value;
    }
})

onMounted(() => {
  if (isEditing.value && route.params.id) {
    const exercise = getExercise(route.params.id as string)
    if (exercise) {
      formData.value = {
          ...exercise,
          jsonData: exercise.jsonData || { difficulty: '' } as any
      }
    }
  } else if (!formData.value.doctorId) {
    formData.value.doctorId = getDoctor()?.id || '0'
  }
})

const handleSubmit = async () => {
  if (!formData.value.name || !formData.value.description || !(formData.value.jsonData as any)?.difficulty || !formData.value.doctorId) {
      alert("Please fill in all required fields (Name, Description, Difficulty, Doctor/Owner ID).")
      return
  }

  try {
    if (isEditing.value && route.params.id) {
      await updateExercise(route.params.id as string, formData.value)
      console.log(`Exercise ${formData.value.name} updated successfully!`)
    } else {
      const { id, ...exerciseData } = formData.value
      await addExercise(exerciseData as Omit<Exercise, 'id'>)
      console.log(`New exercise ${formData.value.name} added successfully!`)
    }
  } catch (error) {
    console.error("Submission error:", error)
    alert("An error occurred while saving the exercise.")
  }

  router.push('/app/exercises')
}
</script>

<style scoped>

.mx-auto {
  max-width: 560px;
  margin: 0 auto;
  padding: 20px 12px;
}
@media (min-width: 768px) {
  .mx-auto {
    padding: 24px 18px;
  }
}
@media (min-width: 1024px) {
  .mx-auto {
    padding: 24px 20px;
  }
}

.page-header {
  margin-bottom: 20px;
  display: block;
  text-align: center;
}

.title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;

}

/* Form */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  border-radius: 0.5rem;
  border: 1px solid #eef2f6;
  background: #fff;
  padding: 18px;
  box-shadow: 0 1px 2px rgba(2, 6, 23, 0.04);
}

.form-group {
  display: flex;
  flex-direction: column;
}

/* Estilo para el asterisco rojo */
.required {
    color: #ef4444; /* Rojo */
    font-weight: 600;
    margin-left: 2px;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333; /* Texto del label oscuro */
  margin-bottom: 6px;
  padding-left: 12px;
}

/* Inputs y Textarea: Fondo y color de texto explícitos para evitar el tema oscuro del navegador */
.form-input,
.form-textarea {
  display: block;
  width: 100%;
  border-radius: 0.5rem;
  border: 1px solid #e6e9ee;
  padding: 8px 12px;
  color: #0f172a; /* Texto dentro del input: Negro (para alto contraste) */
  background: #ffffff; /* Fondo del input: Blanco (para alto contraste) */
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
  font-size: 0.875rem;
}

.form-textarea {
  min-height: 80px;
  resize: vertical;
}

.form-input:focus,
.form-select:focus, /* Aseguramos que el select también use focus */
.form-textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
}

/* Form Actions */
.form-actions {
  display: flex;
  gap: 12px;
  padding-top: 12px;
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

/* Styles for the optional small text */
.text-muted {
  font-size: 0.75rem;
  color: #6b7280;
}
</style>
