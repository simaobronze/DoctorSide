import { createRouter, createWebHistory } from 'vue-router'
import { initializeData, useAppData } from './composables/useAppData'
import { useAuth } from './composables/useAuth'
import Dashboard from './pages/Dashboard.vue'
import ExerciseForm from './pages/ExerciseForm.vue'
import ExercisesList from './pages/ExercisesList.vue'
import LoginPage from './pages/LoginPage.vue'
import PatientForm from './pages/PatientForm.vue'
import PatientsList from './pages/PatientsList.vue'
import PlanForm from './pages/PlanForm.vue'
import PlansList from './pages/PlansList.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    redirect: { name: 'Login' },
  },
  {
    path: '/app',
    component: Dashboard,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'plans',
        name: 'PlansPage',
        component: PlansList,
        meta: { requiresAuth: true },
      },
      {
        path: 'patients',
        name: 'Patients',
        component: PatientsList,
        meta: { requiresAuth: true },
      },
      {
        path: 'exercises',
        name: 'Exercises',
        component: ExercisesList,
        meta: { requiresAuth: true },
      },
    ],
  },
  {
    path: '/app/plans/new',
    name: 'NewPlan',
    component: PlanForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/app/plans/:id/edit',
    name: 'EditPlan',
    component: PlanForm,
    meta: { requiresAuth: true },
  },
  // Legacy paths redirect to new /app versions
  {
    path: '/plans/new',
    redirect: '/app/plans/new',
  },
  {
    path: '/plans/:id/edit',
    redirect: (to) => `/app/plans/${to.params.id}/edit`,
  },
  {
    path: '/app/patients/new',
    name: 'NewPatient',
    component: PatientForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/app/patients/:id/edit',
    name: 'EditPatient',
    component: PatientForm,
    meta: { requiresAuth: true },
  },
  // Legacy paths redirect to new /app versions
  {
    path: '/patients/new',
    redirect: '/app/patients/new',
  },
  {
    path: '/patients/:id/edit',
    redirect: (to) => `/app/patients/${to.params.id}/edit`,
  },
  {
    path: '/app/exercises/new',
    name: 'NewExercise',
    component: ExerciseForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/app/exercises/:id/edit',
    name: 'EditExercise',
    component: ExerciseForm,
    meta: { requiresAuth: true },
  },
  // Legacy paths redirect to new /app versions
  {
    path: '/exercises/new',
    redirect: '/app/exercises/new',
  },
  {
    path: '/exercises/:id/edit',
    redirect: (to) => `/app/exercises/${to.params.id}/edit`,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Route guard for authentication
router.beforeEach(async (to, from, next) => {
  const { isAuthenticated, initializeAuth, getCurrentDoctor } = useAuth()
  const { getPlans } = useAppData()

  // Always restore session from localStorage before any navigation
  initializeAuth()

  if (to.meta.requiresAuth) {
    if (!isAuthenticated.value) {
      return next({ name: 'Login' })
    }

    // Check if data is already loaded to prevent overwriting local changes
    // Only call initializeData if the plans list is empty (first load)
    if (getPlans().length === 0) {
      await initializeData()
    }
  }

  // If already authenticated and trying to access login, redirect to dashboard
  if (to.name === 'Login' && isAuthenticated.value) {
    return next({ name: 'PlansPage' })
  }

  next()
})

export default router
