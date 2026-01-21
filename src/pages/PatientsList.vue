<template>
  <MainLayout>
    <div class="container">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="title">Patients</h1>
        <p class="subtitle">Manage your patient list</p>
      </div>

      <!-- Filters and Search -->
      <div class="filters-grid">
        <!-- Search -->
        <div class="search-col">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, email or SNS ID..."
            class="search-input"
          />
        </div>

        <!-- Sort Filter -->
        <select v-model="sortBy" class="sort-select">
          <option value="name">Name (A-Z)</option>
          <option value="email">Email (A-Z)</option>
          <option value="snsId">SNS ID</option>
        </select>

        <!-- Add Button -->
        <router-link to="/patients/new" class="add-button">
          <svg class="add-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="0.5"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Patient
        </router-link>
      </div>

      <!-- Patients List -->
      <div class="patients-list">
        <div v-if="filteredPatients.length === 0" class="empty-state">
          <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 12H9m4 8H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v11a2 2 0 01-2 2z"
            />
          </svg>
          <p class="empty-text">
            No patients found. Add your first patient to get started.
          </p>
        </div>

        <div
          v-for="patient in filteredPatients"
          :key="patient.id"
          class="patient-card"
        >
          <div class="patient-row">
            <!-- Patient Photo -->
            <div class="photo-col">
              <img
                :src="patient.photo"
                :alt="patient.name"
                class="patient-photo"
              />
            </div>

            <!-- Patient Details -->
            <div class="patient-details">
              <div class="details-top">
                <div class="details-main">
                  <h3 class="patient-name">{{ patient.name }}</h3>
                  <p class="patient-email">{{ patient.email }}</p>
                  <p v-if="patient.phone" class="patient-meta">{{ patient.phone }}</p>
                  <p v-if="patient.address" class="patient-meta">{{ patient.address }}</p>
                  <p class="patient-sns">
                    SNS ID:
                    <span class="sns-value">{{ patient.snsId }}</span>
                  </p>
                </div>

                <!-- Actions -->
                <div class="actions">
                  <router-link
                    :to="`/patients/${patient.id}/edit`"
                    class="icon-button edit-button"
                    title="Edit patient"
                  >
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </router-link>

                  <button
                    @click="deletePatientConfirm(patient.id)"
                    class="icon-button delete-button"
                    type="button"
                    title="Delete patient"
                  >
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppData } from '../composables/useAppData'
import MainLayout from '../layouts/MainLayout.vue'


const { getPatients, deletePatient } = useAppData()

const searchQuery = ref('')
const sortBy = ref<'name' | 'email' | 'snsId'>('name')

const filteredPatients = computed(() => {
  const search = searchQuery.value.toLowerCase()
  const base = getPatients() 
  let filtered = base.filter((patient) => {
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
</script>

<style scoped>
/* Layout container */
.container{max-width:1120px;margin:0 auto;padding:32px 16px}
@media(min-width:768px){.container{padding:32px 24px}}
@media(min-width:1024px){.container{padding:32px 32px}}

/* Header */
.page-header{margin-bottom:32px}
.title{font-size:1.875rem;font-weight:700;color:var(--neutral-900,#0f172a);margin:0}
.subtitle{margin-top:8px;color:var(--neutral-600,#64748b)}

/* Filters */
.filters-grid{display:grid;grid-template-columns:1fr;gap:16px;margin-bottom:32px}
@media(min-width:640px){.filters-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.filters-grid{grid-template-columns:repeat(4,1fr)}}
.search-col{grid-column:span 1}
@media(min-width:1024px){.search-col{grid-column:span 2}}
.search-input{width:100%;padding:8px 12px;border-radius:0.5rem;border:1px solid #e6e9ee;color:var(--neutral-900,#0f172a);outline:none}
.search-input::placeholder{color:#9aa4b2}
.search-input:focus{border-color:var(--primary-500,#2563eb);box-shadow:0 0 0 4px rgba(37,99,235,0.08)}
.sort-select{padding:8px 12px;border-radius:0.5rem;border:1px solid #e6e9ee;color:var(--neutral-900,#0f172a)}
.add-button{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;background:var(--primary-600,#2563eb);color:#fff;border-radius:0.5rem;text-decoration:none}
.add-button:hover{background:var(--primary-700,#1e40af)}
.add-icon{width:12px;height:12px}

/* Patients list */
.patients-list{display:flex;flex-direction:column;gap:16px}
.empty-state{border:1px dashed #e6e9ee;background:#f8fafc;padding:48px;text-align:center;border-radius:0.5rem}
.empty-icon{width:32px;height:32px;color:#9aa4b2;margin:0 auto}
.empty-text{margin-top:16px;color:#64748b}

.patient-card{border:1px solid #eef2f6;background:#fff;padding:24px;border-radius:0.5rem;box-shadow:0 1px 2px rgba(2,6,23,0.04);transition:box-shadow .15s}
.patient-card:hover{box-shadow:0 6px 20px rgba(2,6,23,0.08)}
.patient-row{display:flex;gap:24px}
.photo-col{flex-shrink:0}
.patient-photo{width:64px;height:64px;border-radius:9999px;object-fit:cover;box-shadow:0 0 0 2px rgba(37,99,235,0.08)}
.patient-details{flex:1}
.details-top{display:flex;align-items:flex-start;justify-content:space-between}
.details-main{flex:1}
.patient-name{font-size:1.125rem;font-weight:600;margin:0;color:var(--neutral-900,#0f172a)}
.patient-email{margin:4px 0;color:#64748b;font-size:0.875rem}
.patient-meta{color:#64748b;font-size:0.875rem;margin:2px 0}
.patient-sns{font-size:0.75rem;color:#94a3b8;margin-top:8px}
.sns-value{font-weight:500;color:#374151}

.actions{display:flex;gap:8px}
.icon-button{border-radius:0.5rem;padding:6px;color:#64748b;background:transparent;border:none;display:inline-flex;align-items:center}
.icon-button:hover{background:rgba(15,23,42,0.03)}
.delete-button:hover{background:rgba(239,68,68,0.06);color:#dc2626}
.icon{width:16px;height:16px}
</style>
