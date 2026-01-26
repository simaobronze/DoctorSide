<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout.vue'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppData } from '../composables/useAppData'
import { useAuth } from '../composables/useAuth'
import type { Plan, PlanExercise } from '../types'

// --- Initialization and useAppData data ---
const router = useRouter()
// Destructure the necessary functions from the composable
const { deletePlan, getExercises, setSelectedPlan } = useAppData()
const { getCurrentDoctor } = useAuth()
const currentDoctor = getCurrentDoctor()

// The plans data is fetched reactively from the composable

const plans = ref<Plan[]>([])

onMounted(async () => {
  plans.value = await useAppData().getPlans()
})

const searchTerm = ref('')
const sortOption = ref('planTitle')

const goToNewPlanForm = () => {
  router.push('/app/plans/new')
}

// Icons (assuming they are available globally or imported)
const ICON_LIST =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="btn-icon"><path d="M8 6h13M8 12h13M8 18h13M3 6h1m0 6h1m0 6h1"></path></svg>'
const ICON_PLUS =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="btn-icon"><path d="M12 5v14M5 12h14"></path></svg>'
const ICON_PLAN =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="exercise-avatar-icon"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>'
const ICON_PENCIL =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-btn-svg"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>'
const ICON_TRASH =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-btn-svg"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"></path></svg>'
const ICON_INFO =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="empty-state-icon"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'

// Filters and sorting logic
const filteredAndSortedPlans = computed(() => {
  let result = plans.value.slice()

  // Filter by patient name, plan title, or description
  if (searchTerm.value) {
    const lowerCaseSearch = searchTerm.value.toLowerCase()
    result = result.filter(
      (plan) =>
        // patient object is embedded in the Plan type and fetched by initializeData
        plan.patient?.name.toLowerCase().includes(lowerCaseSearch) ||
        plan.title.toLowerCase().includes(lowerCaseSearch) ||
        plan.description.toLowerCase().includes(lowerCaseSearch),
    )
  }

  // Sorting logic
  result.sort((a, b) => {
    switch (sortOption.value) {
      case 'patientName':
        // Sort by patient name (safe check for patient existence)
        const aName = a.patient?.name || ''
        const bName = b.patient?.name || ''
        return aName.localeCompare(bName)
      case 'planTitle':
        return a.title.localeCompare(b.title)
      case 'difficulty':
        const order = { beginner: 1, intermediate: 2, advanced: 3 }
        return (order[a.difficulty] || 99) - (order[b.difficulty] || 99)
      case 'createdAt':
        // Sort by creation date (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      default:
        return 0
    }
  })

  return result
})

// Map difficulty to CSS class
const getDifficultyClass = (difficulty: string | undefined) => {
  // Added type
  if (!difficulty) return 'difficulty-medium'
  switch (difficulty.toLowerCase()) {
    case 'beginner':
      return 'difficulty-easy'
    case 'intermediate':
      return 'difficulty-medium'
    case 'advanced':
      return 'difficulty-hard'
    default:
      return 'difficulty-medium'
  }
}

// FIX: Parameter 'plan' implicitly has an 'any' type.
const getPatientsSummary = (plan: Plan) => {
  return typeof plan.patientId === 'string' ? plan.patientId : plan.patientId.name
}

// FIX: Parameter 'item' implicitly has an 'any' type.
const getExercisesSummary = (plan: Plan) => {
  if (!plan.plan_exerciseId || plan.plan_exerciseId.length === 0) return 'No exercises assigned.'

  // Fetch the current full list of exercises from the library
  const library = getExercises()

  const exerciseNames = plan.plan_exerciseId.map((item: PlanExercise) => {
    /**
     * Try to get the name from the nested object first.
     * If missing (common in newly created plans), search the library using exerciseId.
     */
    const name = item.exercise?.name || library.find((ex) => ex.id === item.exerciseId)?.name
    return name || 'Unknown Exercise'
  })

  const summary = exerciseNames.slice(0, 3).join(', ')
  return exerciseNames.length > 3 ? `${summary}, ...` : summary
}
// Action Functions
// FIX: Parameter 'planId' implicitly has an 'any' type.
const editPlan = (planId: string) => {
  const plan = plans.value.find((p) => p.documentId === planId)
  if (plan) {
    setSelectedPlan(plan)
    localStorage.setItem('selectedPlan', JSON.stringify(plan))
  }
  router.push(`/app/plans/${planId}/edit`)
}

// CORRECTION: Removed the explicit type annotation from the inline JS version,
// but added 'id: string' type now that we are using lang="ts".
const deletePlanConfirm = async (id: string) => {
  if (confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
    try {
      await deletePlan(id) // Call the async function from useAppData
    } catch (error) {
      console.error(`Error deleting plan ${id}:`, error)
      alert('An error occurred while deleting the plan.')
    }
  }
}
</script>

<template>
  <MainLayout>
    <div class="page-wrapper">
      <header class="page-header">
        <div>
          <h1 class="page-title">Exercise Plans</h1>
          <p class="page-subtitle">
            Management of rehabilitation and training plans assigned to patients.
          </p>
        </div>
        <div class="page-header-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">{{ plans.length }} total plans</span>
        </div>
      </header>

      <div class="filters-card">
        <div class="filters-group filters-group-search">
          <label for="search" class="field-label">Search Plans</label>
          <input
            id="search"
            type="text"
            v-model="searchTerm"
            placeholder="Patient name or plan title..."
            class="field-input"
          />
        </div>

        <div class="filters-group filters-group-sort">
          <label for="sort" class="field-label">Sort by</label>
          <select id="sort" v-model="sortOption" class="field-select">
            <option value="planTitle">Plan Title</option>
            <option value="patientName">Patient Name</option>
            <option value="difficulty">Difficulty</option>
            <option value="createdAt">Creation Date</option>
          </select>
        </div>

        <div class="filters-group filters-group-button">
          <button class="btn-primary" @click="goToNewPlanForm">
            <span v-html="ICON_PLUS"></span>
            Create New Plan
          </button>
        </div>
      </div>

      <div v-if="filteredAndSortedPlans.length" class="card-list">
        <div
          v-for="plan in filteredAndSortedPlans"
          :key="plan.documentId"
          class="exercise-card plan-card"
        >
          <div class="exercise-main">
            <div class="exercise-title-row">
              <div class="exercise-avatar" v-html="ICON_PLAN"></div>
              <div class="exercise-text-block">
                <router-link :to="`/app/plans/${plan.documentId}/edit`" class="exercise-title-link">
                  <h2 class="exercise-title">{{ plan.title }}</h2>
                </router-link>

                <div class="exercise-meta-row">
                  <span class="exercise-level-label">Difficulty:</span>
                  <span class="exercise-level-badge" :class="getDifficultyClass(plan.difficulty)">
                    {{ plan.difficulty.toUpperCase() }}
                  </span>

                  <span class="exercise-level-label" style="margin-left: 12px">Patient:</span>
                  <span
                    class="exercise-level-label"
                    style="font-weight: 600; color: var(--text-main)"
                  >
                    {{ getPatientsSummary(plan) }}
                  </span>
                </div>
              </div>
            </div>

            <p class="exercise-description">
              <span style="font-weight: 600">Assigned Exercises:</span>
              {{ getExercisesSummary(plan) }}
            </p>

            <p
              class="exercise-description"
              style="margin-top: 8px; border-left: 2px solid var(--border-soft); padding-left: 8px"
            >
              <span style="font-weight: 600">Description:</span> {{ plan.description }}
            </p>
          </div>

          <div class="exercise-actions">
            <button
              @click.prevent="editPlan(plan.documentId)"
              class="icon-btn icon-btn-edit"
              aria-label="Edit Plan"
            >
              <span v-html="ICON_PENCIL"></span>
            </button>
            <button
              @click.prevent="deletePlanConfirm(plan.documentId)"
              class="icon-btn icon-btn-delete"
              aria-label="Delete Plan"
            >
              <span v-html="ICON_TRASH"></span>
            </button>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <span v-html="ICON_INFO"></span>
        <p class="empty-state-text">No plans found matching the search criteria.</p>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
/* ADDED: Style to make the title link look clean and functional */
.exercise-title-link {
  text-decoration: none; /* Removes underline */
  color: inherit; /* Inherits the main title color */
  display: block;
}

.exercise-title-link:hover .exercise-title {
  color: var(--primary); /* Optional: provides visual feedback on hover */
}

/* CSS styles are generally language-agnostic but kept for completeness */
:root {
  --primary: #0284c7;
  --primary-soft: #e0f2fe;
  --bg-page: #f3f4f6;
  --text-main: #0f172a;
  --text-muted: #6b7280;
  --border-soft: #e5e7eb;
}

/* General background */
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

/* Main container */
.page-wrapper {
  max-width: 1120px;
  margin: 0 auto;
}

/* Header */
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

/* Right Badge */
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

/* Filters */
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

/* Inputs */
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

/* Primary Button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 999px;
  background: #0284c7;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(2, 132, 199, 0.35);
  transition:
    background 0.15s ease,
    box-shadow 0.15s ease;
}

.btn-primary .btn-icon {
  width: 16px;
  height: 16px;
}

.btn-primary:hover {
  background: #026199;
  box-shadow: 0 16px 36px rgba(2, 132, 199, 0.45);
}

/* List / Empty State */
.card-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

/* Exercise Card (used for Plan) */
.exercise-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 18px 16px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease;
}

.exercise-card:hover {
  border-color: rgba(2, 132, 199, 0.65);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.14);
}

/* Main Content */
.exercise-main {
  flex: 1;
}

.exercise-title-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.exercise-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
}

.exercise-avatar-icon {
  width: 18px;
  height: 18px;
}

.exercise-text-block {
  display: flex;
  flex-direction: column;
}

.exercise-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
}

/* Level + badge */
.exercise-meta-row {
  margin-top: 2px;
  margin-bottom: 4px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.exercise-level-label {
  color: var(--text-muted);
  font-weight: 500;
}

.exercise-level-badge {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 2px 10px;
  border-radius: 999px;
}

/* HARD / MEDIUM / EASY colors */
.difficulty-hard {
  background: #fee2e2;
  color: #b91c1c;
}

.difficulty-medium {
  background: #fef3c7;
  color: #92400e;
}

.difficulty-easy {
  background: #dcfce7;
  color: #166534;
}

.exercise-description {
  margin-top: 4px;
  font-size: 13px;
  color: var(--text-muted);
}

/* Actions / Icons */
.exercise-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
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

/* Responsive */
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

  .exercise-card {
    flex-direction: column;
  }

  .exercise-actions {
    flex-direction: row;
    justify-content: flex-end;
  }
}
</style>
