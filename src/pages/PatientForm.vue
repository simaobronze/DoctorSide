<template>
  <MainLayout>
    <div class="mx-auto">
      <div class="page-header">
        <h1 class="title">
          {{ isEditing ? 'Edit Patient' : 'Add New Patient' }}
        </h1>
      </div>

      <!-- Form -->
      <form
        @submit.prevent="handleSubmit"
        class="form-container"
      >
        <!-- Name -->
        <div class="form-group">
          <label class="form-label">Name <span class="required">*</span></label>
          <input
            v-model="formData.name"
            type="text"
            required
            class="form-input"
            placeholder="Enter patient name"
          />
        </div>

        <!-- Email -->
        <div class="form-group">
          <label class="form-label">Email <span class="required">*</span></label>
          <input
            v-model="formData.email"
            type="email"
            required
            class="form-input"
            placeholder="Enter patient email"
          />
        </div>

        <!-- Phone -->
        <div class="form-group">
          <label class="form-label">Phone</label>
          <input
            v-model="formData.phone"
            type="tel"
            class="form-input"
            placeholder="Enter phone number"
          />
        </div>

        <!-- Address -->
        <div class="form-group">
          <label class="form-label">Address</label>
          <textarea
            v-model="formData.address"
            rows="3"
            class="form-textarea"
            placeholder="Enter patient address"
          ></textarea>
        </div>

        <!-- SNS ID -->
        <div class="form-group">
          <label class="form-label">SNS ID <span class="required">*</span></label>
          <input
            v-model="formData.snsId"
            type="text"
            required
            class="form-input"
            placeholder="Enter SNS ID"
          />
        </div>

        <!-- Doctor ID -->
        <div class="form-group">
          <label class="form-label">Doctor ID <span class="required">*</span></label>
          <input
            v-model="formData.doctorId"
            type="text"
            required
            class="form-input"
            placeholder="Enter doctor ID"
          />
        </div>

        <!-- Photo URL -->
        <div class="form-group">
          <input
            v-model="formData.photo"
            type="text"
            class="form-input"
            placeholder="Photo URL (optional)"
          />
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
          <button
            type="button"
            @click="router.push('/app/patients')"
            class="btn btn-cancel"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="btn btn-primary"
          >
            {{ isEditing ? 'Update Patient' : 'Add Patient' }}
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
import type { Patient } from '../types'

const router = useRouter()
const route = useRoute()
const { getPatient, addPatient, updatePatient } = useAppData()

const isEditing = computed(() => !!route.params.id)

const formData = ref<Patient>({
  id: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
  snsId: '',
  doctorId: '',
})

onMounted(() => {
  if (isEditing.value && route.params.id) {
    const patient = getPatient(route.params.id as string)
    if (patient) {
      formData.value = { ...patient }
    }
  }
})

const handleSubmit = async () => {
  if (isEditing.value && route.params.id) {
    await updatePatient(route.params.id as string, formData.value)
  } else {
    const { id, ...patientData } = formData.value
    await addPatient(patientData)
  }

  router.push('/app/patients')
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

/* Page Header */
.page-header {
  margin-bottom: 20px;
  text-align: center;
  display: block;
}

.title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  text-align: center;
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

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 6px;
  padding-left: 12px;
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

.photo-preview {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}

.photo-image {
  width: 96px;
  height: 96px;
  border-radius: 9999px;
  object-fit: cover;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.08);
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
</style>
