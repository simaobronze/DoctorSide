<template>
  <main-layout>
    <div class="page-wrapper">
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Exercises</h1>
          <p class="page-subtitle">Manage your exercise library</p>
        </div>
        <div class="page-header-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">Exercise library</span>
        </div>
      </div>

      <div class="filters-card">
        <div class="filters-group filters-group-search">
          <label class="field-label">Search</label>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by exercise name..."
            class="field-input"
          />
        </div>

        <div class="filters-group filters-group-sort">
          <label class="field-label">Sort by</label>
          <select v-model="sortBy" class="field-select">
            <option value="name">Name (A–Z)</option>
            <option value="difficulty-asc">Difficulty (Easy > Hard)</option>
            <option value="difficulty-desc">Difficulty (Hard > Easy)</option>
          </select>
        </div>

        <div class="filters-group filters-group-button">
          <router-link to="/app/exercises/new" class="btn-primary">
            <svg class="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>Add Exercise</span>
          </router-link>
        </div>
      </div>

      <div class="card-list">
        <div v-if="filteredExercises.length === 0" class="empty-state">
          <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <p class="empty-state-text">
            No exercises found. Add your first exercise to get started.
          </p>
        </div>

        <div v-for="exercise in filteredExercises" :key="exercise.id" class="exercise-card">
          <div class="exercise-main">
            <div class="exercise-title-row">
              <div class="exercise-avatar">
                <svg
                  class="exercise-avatar-icon"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>

              <div class="exercise-text-block">
                <router-link
                  :to="`/app/exercises/${exercise.documentId}/edit`"
                  class="exercise-title-link"
                >
                  <h3 class="exercise-title">{{ exercise.name }}</h3>
                </router-link>

                <div v-if="(exercise.jsonData as any)?.difficulty" class="exercise-meta-row">
                  <span class="exercise-level-label">Level:</span>
                  <span
                    class="exercise-level-badge"
                    :class="`difficulty-${String((exercise.jsonData as any).difficulty).toLowerCase()}`"
                  >
                    {{ String((exercise.jsonData as any).difficulty).toUpperCase() }}
                  </span>
                </div>

                <p class="exercise-description">
                  {{ exercise.description }}
                </p>
              </div>
            </div>
          </div>

          <div class="exercise-actions">
            <router-link
              :to="`/app/exercises/${exercise.documentId}/edit`"
              class="icon-btn icon-btn-edit"
              title="Edit exercise"
              @click.native="saveSelectedExercise(exercise)"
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
              @click="deleteExerciseConfirm(exercise.id)"
              class="icon-btn icon-btn-delete"
              title="Delete exercise"
            >
              <svg class="icon-btn-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4
                    a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </main-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppData } from '../composables/useAppData'
import MainLayout from '../layouts/MainLayout.vue'
import type { Exercise } from '../types'

const { getExercises, deleteExercise, setSelectedExercise } = useAppData()
const searchQuery = ref('')
const sortBy = ref<'name' | 'difficulty-asc' | 'difficulty-desc'>('name')

const exercises = computed(() => getExercises())

const difficultyOrder: Record<string, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
}

const getDifficultyValue = (exercise: Exercise): number => {
  const difficultyKey = String((exercise.jsonData as any)?.difficulty || '').toLowerCase()
  return difficultyOrder[difficultyKey] || 99
}

const filteredExercises = computed(() => {
  let filtered = exercises.value.filter((exercise) =>
    exercise.name.toLowerCase().includes(searchQuery.value.toLowerCase()),
  )

  switch (sortBy.value) {
    case 'name':
      filtered.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'difficulty-asc':
      filtered.sort((a, b) => getDifficultyValue(a) - getDifficultyValue(b))
      break
    case 'difficulty-desc':
      filtered.sort((a, b) => getDifficultyValue(b) - getDifficultyValue(a))
      break
  }

  return filtered
})

const deleteExerciseConfirm = (id: string) => {
  if (confirm('Are you sure you want to delete this exercise?')) {
    deleteExercise(id)
  }
}

function saveSelectedExercise(exercise: any) {
  const exerciseFound = exercises.value.find((e) => e.documentId === exercise.documentId)
  if (exerciseFound) {
    setSelectedExercise(exerciseFound)
    console.log('Selected exercise set for editing:', exerciseFound)
    localStorage.setItem('selectedExercise', JSON.stringify(exerciseFound))
  }
}
</script>

<style>
:root {
  --primary: #0284c7;
  --primary-soft: #e0f2fe;
  --bg-page: #f3f4f6;
  --text-main: #0f172a;
  --text-muted: #6b7280;
  --border-soft: #e5e7eb;
}

/* Fondo general */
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

/* Contenedor principal */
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

/* Badge derecha */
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

/* Filtros */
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

/* Botón principal */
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

/* Lista / estado vacío */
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

/* Tarjeta de ejercicio */
.exercise-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 18px 16px;
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
  transition:
    box-shadow 0.15s ease,
    border-color 0.15s ease;
}

.exercise-card:hover {
  border-color: rgba(2, 132, 199, 0.65);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.14);
}

/* Contenido principal */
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
  letter-spacing: 0.03em;
  padding: 2px 10px;
  border-radius: 999px;
}

.exercise-title-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.exercise-title-link:hover .exercise-title {
  color: var(--primary);
}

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

/* Acciones / iconos */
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
