<template>
  <div class="modal-overlay" @click="emit('close')">
    <div class="modal-content" @click.stop>
      <!-- Header -->
      <div class="modal-header">
        <h2>Doctor Profile</h2>
        <button class="close-button" @click="emit('close')">✕</button>
      </div>

      <!-- Content -->
      <div class="modal-body">
        <!-- Photo -->
        <div class="photo-wrapper">
          <img :src="photoSrc" alt="Profile" class="photo" />
        </div>

        <!-- Name -->
        <div class="field">
          <label>Name</label>
          <input v-model="formData.name" type="text" />
        </div>

        <!-- Email -->
        <div class="field">
          <label>Email</label>
          <input v-model="formData.email" type="email" />
        </div>

        <!-- Phone -->
        <div class="field">
          <label>Phone</label>
          <input v-model="formData.phone" type="tel" />
        </div>

        <!-- Address -->
        <div class="field">
          <label>Address</label>
          <textarea v-model="formData.address" rows="3" />
        </div>

        <!-- Specialization -->
        <div class="field">
          <label>Specialization</label>
          <input v-model="formData.specialization" type="text" />
        </div>

        <!-- Age -->
        <div class="field">
          <label>Age</label>
          <input v-model.number="formData.age" type="number" />
        </div>

        <!-- Photo URL -->
        <!--
        <div class="field">
          <label>Photo URL</label>
          <input v-model="photoSrc" type="text" />
        </div>
        -->
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <div class="footer-buttons">
          <button class="btn-secondary" @click="emit('close')">Cancel</button>
          <button class="btn-primary" @click="handleSave">Save</button>
        </div>
        <button class="btn-logout" @click="handleLogout">Logout</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import personIcon from '../assets/personIcon.png'
import { useAppData } from '../composables/useAppData'
import { useAuth } from '../composables/useAuth'
import type { Doctor } from '../types'

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()
const { getDoctor, updateDoctor } = useAppData()
const { logout } = useAuth()

const currentDoctor = getDoctor()
const defaultPhoto = personIcon

const formData = ref<Doctor>({ ...currentDoctor } as Doctor)

const strapi_url = import.meta.env.VITE_STRAPI_URL as string

const photoSrc = computed(() => {
  const photo = formData.value.photo
  if (photo) {
    if (
      typeof photo === 'object' &&
      'url' in photo &&
      typeof photo.url === 'string' &&
      photo.url.trim() !== ''
    ) {
      return `${strapi_url}${photo.url}`
    }
    if (typeof photo === 'string' && photo.trim() !== '') {
      return `${strapi_url}${photo}`
    }
  }
  return defaultPhoto
})

const handleSave = async () => {
  await updateDoctor(formData.value)
  emit('close')
}

const handleLogout = () => {
  if (confirm('Are you sure you want to logout?')) {
    logout()
    router.push('/login')
  }
}

// BLOCK BACKGROUND SCROLL WHEN MODAL IS OPEN
onMounted(() => {
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: #ffffff;
  border-radius: 16px;
  width: 90%;
  max-width: 420px;
  max-height: 80vh;
  padding: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
}

/* Header */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e5e5e5;
  padding-bottom: 8px;
}

.modal-header h2 {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.close-button {
  border: none;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
}

/* Body */
.modal-body {
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.photo-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.photo {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #e0f2fe;
}

/* Campos */
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.field input,
.field textarea {
  border-radius: 8px;
  border: 1px solid #d1d5db;
  padding: 8px 10px;
  font-size: 14px;
  outline: none;
}

.field input:focus,
.field textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
}

/* Footer */
.modal-footer {
  border-top: 1px solid #e5e5e5;
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer-buttons {
  display: flex;
  gap: 8px;
}

.btn-secondary,
.btn-primary,
.btn-logout {
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

/* Botones */
.btn-secondary {
  flex: 1;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
}

.btn-primary {
  flex: 1;
  border: none;
  background: #2563eb;
  color: #ffffff;
}

.btn-logout {
  width: 100%;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}
.field input,
.field textarea {
  border-radius: 8px;
  border: 1px solid #d1d5db;
  padding: 8px 10px;
  font-size: 14px;
  outline: none;

  background-color: #ffffff;
  color: #111827;

  -webkit-text-fill-color: #111827;
  transition:
    background-color 0.2s,
    color 0.2s;
}

/* Scrollbar claro dentro del modal */
.modal-body {
  scrollbar-width: thin;
  scrollbar-color: #9ca3af #f3f4f6;
}

/* WebKit (Chrome, Edge, Safari) */
.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb {
  background-color: #9ca3af;
  border-radius: 4px;
}
</style>
