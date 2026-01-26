<template>
  <MainLayout>
    <div class="page-wrapper">
      <header class="page-header">
        <div>
          <h1 class="page-title">Patients</h1>
          <p class="page-subtitle">Manage your patient list</p>
        </div>
        <div class="page-header-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">{{ totalPatients }} total patients</span>
        </div>
      </header>

      <div class="filters-card">
        <div class="filters-group filters-group-search">
          <label class="field-label" for="search">Search Patients</label>
          <input
            id="search"
            v-model="searchQuery"
            type="text"
            class="field-input"
            placeholder="Search by name, email or SNS ID..."
          />
        </div>

        <div class="filters-group filters-group-sort">
          <label class="field-label" for="sort">Sort by</label>
          <select id="sort" v-model="sortBy" class="field-select">
            <option value="name">Name (A-Z)</option>
            <option value="email">Email (A-Z)</option>
            <option value="snsId">SNS ID</option>
          </select>
        </div>

        <div class="filters-group filters-group-button">
          <router-link to="/app/patients/new" class="btn-primary btn-primary-link">
            <svg
              class="btn-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Patient
          </router-link>
        </div>
      </div>

      <div v-if="filteredPatients.length" class="card-list">
        <div v-for="patient in filteredPatients" :key="patient.id" class="patient-card">
          <div class="patient-main">
            <div class="patient-avatar">
              <img :src="getPatientPhotoUrl(patient)" :alt="patient.name" @error="setPlaceholder" />
            </div>
            <div class="patient-text">
              <h2 class="patient-name">{{ patient.name }}</h2>
              <p class="patient-email">{{ patient.email }}</p>
              <p v-if="patient.phone" class="patient-meta">{{ patient.phone }}</p>
              <p v-if="patient.address" class="patient-meta">{{ patient.address }}</p>
              <p class="patient-sns">
                SNS ID: <span class="sns-value">{{ patient.snsId }}</span>
              </p>
            </div>
          </div>

          <div class="patient-actions">
            <router-link
              :to="`/app/patients/${patient.documentId}/edit`"
              class="icon-btn icon-btn-edit"
              title="Edit patient"
              @click.native="saveSelectedPatient(patient)"
            >
              <svg
                class="icon-btn-svg"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
            </router-link>

            <button
              @click="deletePatientConfirm(patient.id)"
              class="icon-btn icon-btn-delete"
              type="button"
              title="Delete patient"
            >
              <svg class="icon-btn-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4.354a4 4 0 110 5.292M15 12H9m4 8H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v11a2 2 0 01-2 2z"
          />
        </svg>
        <p class="empty-state-text">No patients found. Add your first patient to get started.</p>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import personIcon from '../assets/personIcon.png'
import { useAppData } from '../composables/useAppData'
import { useAuth } from '../composables/useAuth'
import MainLayout from '../layouts/MainLayout.vue'
const personIconUrl =
  typeof personIcon === 'string' ? personIcon : (personIcon as any).default || ''

const strapi_url = import.meta.env.VITE_STRAPI_URL

const { getPatients, deletePatient, setSelectedPatient } = useAppData()
const { getCurrentDoctor } = useAuth()
const currentDoctor = getCurrentDoctor()

const searchQuery = ref('')
const sortBy = ref<'name' | 'email' | 'snsId'>('name')

// Use patients from currentDoctor if available, else fallback to getPatients
const loadedPatients = computed(() => {
  // If you want to filter patients by current doctor, do it here, otherwise just return all patients
  return getPatients()
})
const totalPatients = computed(() => loadedPatients.value.length)

const setPlaceholder = (event: Event) => {
  const img = event.target as HTMLImageElement | null
  if (!img) return
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = personIconUrl
}

const filteredPatients = computed(() => {
  const search = searchQuery.value.toLowerCase()
  let filtered = loadedPatients.value.filter((patient) => {
    return (
      patient.name.toLowerCase().includes(search) ||
      patient.email.toLowerCase().includes(search) ||
      patient.snsId.toLowerCase().includes(search)
    )
  })

  switch (sortBy.value) {
    case 'email':
      filtered = [...filtered].sort((a, b) => a.email.localeCompare(b.email))
      break
    case 'snsId':
      filtered = [...filtered].sort((a, b) => a.snsId.localeCompare(b.snsId))
      break
    case 'name':
    default:
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))
  }

  return filtered
})

const deletePatientConfirm = (id: string) => {
  if (confirm('Are you sure you want to delete this patient?')) {
    deletePatient(id)
  }
}

// Helper to get patient photo URL safely
function getPatientPhotoUrl(patient: any) {
  if (!patient.photo) return personIconUrl
  if (typeof patient.photo === 'string') {
    // If photo is a string, assume it's a direct URL or path
    if (patient.photo.startsWith('http')) return patient.photo
    return strapi_url + patient.photo
  }
  if (typeof patient.photo === 'object' && patient.photo.url) {
    return strapi_url + patient.photo.url
  }
  return personIconUrl
}

function saveSelectedPatient(patient: any) {
  const patientFound = loadedPatients.value.find((p) => p.documentId === patient.documentId)
  if (patientFound) {
    setSelectedPatient(patientFound)
    localStorage.setItem('selectedPatient', JSON.stringify(patientFound))
  }
}
</script>

<style scoped>
:root {
  --primary: #0284c7;
  --primary-soft: #e0f2fe;
  --bg-page: #f3f4f6;
  --text-main: #0f172a;
  --text-muted: #6b7280;
  --border-soft: #e5e7eb;
}

:global(body) {
  margin: 0;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
  background: var(--bg-page);
  color: var(--text-main);
}

.page-wrapper {
  max-width: 1120px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  color: var(--text-main);
}

.page-subtitle {
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-muted);
}

.page-header-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--primary-soft);
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--primary);
}

.badge-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--primary);
}

.filters-card {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
  padding: 16px;
  margin-bottom: 24px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.filters-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filters-group-search {
  flex: 1 1 260px;
}

.filters-group-sort {
  flex: 0 0 220px;
}

.filters-group-button {
  flex: 0 0 200px;
  align-items: flex-end;
}

.field-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  padding-left: 12px;
}

.field-input,
.field-select {
  width: 100%;
  border-radius: 10px;
  border: 1px solid var(--border-soft);
  padding: 8px 12px;
  font-size: 14px;
  background: #f9fafb;
  color: var(--text-main);
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;
}

.field-input::placeholder {
  color: #9ca3af;
}

.field-input:focus,
.field-select:focus {
  background: #ffffff;
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.18);
}

.btn-primary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--primary);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  box-shadow: none;
  transition: background 0.15s ease;
}

.btn-icon {
  width: 16px;
  height: 16px;
}

.btn-primary-link:hover {
  background: #026199;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.patient-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease;
}

.patient-card:hover {
  border-color: rgba(2, 132, 199, 0.65);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.14);
}

.patient-main {
  display: flex;
  gap: 12px;
  flex: 1;
}

.patient-avatar img {
  width: 64px;
  height: 64px;
  border-radius: 999px;
  object-fit: cover;
  box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.14);
}

.patient-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.patient-name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
}

.patient-email,
.patient-meta {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
}

.patient-sns {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.sns-value {
  font-weight: 600;
  color: var(--text-main);
}

.patient-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  text-decoration: none;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.icon-btn-svg {
  width: 16px;
  height: 16px;
}

.icon-btn-edit:hover {
  background: rgba(2, 132, 199, 0.08);
  color: var(--primary);
}

.icon-btn-delete:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.empty-state {
  padding: 40px 24px;
  border-radius: 18px;
  border: 1px dashed #bfdbfe;
  background: #eff6ff;
  text-align: center;
}

.empty-state-icon {
  width: 40px;
  height: 40px;
  margin-bottom: 12px;
  color: var(--primary);
}

.empty-state-text {
  margin: 0;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .filters-card {
    flex-direction: column;
    align-items: stretch;
  }

  .filters-group-sort,
  .filters-group-button {
    flex: 1 1 auto;
  }

  .patient-card {
    flex-direction: column;
  }

  .patient-actions {
    align-self: flex-end;
  }
}
</style>
