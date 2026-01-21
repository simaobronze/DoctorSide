import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth'
import { initializeData, useAppData } from './composables/useAppData'
import Dashboard from './pages/Dashboard.vue'
import LoginPage from './pages/LoginPage.vue'
import PlansList from './pages/PlansList.vue'
import PatientsList from './pages/PatientsList.vue'
import ExercisesList from './pages/ExercisesList.vue'
import PlanForm from './pages/PlanForm.vue'
import PatientForm from './pages/PatientForm.vue'
import ExerciseForm from './pages/ExerciseForm.vue'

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
  // Formularios siguen como rutas de nivel superior (si quieres también podrían ser hijos)
  {
    path: '/plans/new',
    name: 'NewPlan',
    component: PlanForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/plans/:id/edit',
    name: 'EditPlan',
    component: PlanForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/patients/new',
    name: 'NewPatient',
    component: PatientForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/patients/:id/edit',
    name: 'EditPatient',
    component: PatientForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/exercises/new',
    name: 'NewExercise',
    component: ExerciseForm,
    meta: { requiresAuth: true },
  },
  {
    path: '/exercises/:id/edit',
    name: 'EditExercise',
    component: ExerciseForm,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Route guard for authentication
router.beforeEach(async (to, from, next) => {
  const { isAuthenticated } = useAuth()
  const { getPlans } = useAppData()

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

  if (to.name === 'Login' && isAuthenticated.value) {
    return next({ name: 'Dashboard' })
  }

  next()
})


export default router


