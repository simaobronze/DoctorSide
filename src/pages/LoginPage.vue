<template>
  <div class="auth-page">
    <div class="auth-inner">
      <div class="logo-block">
        <h1 class="title-xl" style="margin-bottom: 1rem">TeleRehabCP</h1>
        <p class="muted-text">Doctor Management Portal</p>
      </div>

      <div class="card">
        <!-- Login Form -->
        <template v-if="!showForgotPassword">
          <h2 class="title-xl" style="font-size: 1.25rem; margin-bottom: 1rem">Login</h2>

          <form @submit.prevent="handleLogin">
            <div style="margin-bottom: 1rem">
              <label class="muted-text input-label hide">Email</label>
              <input
                v-model="email"
                type="email"
                required
                class="input-field"
                placeholder="Enter your email"
              />
            </div>

            <div style="margin-bottom: 1rem">
              <label class="muted-text input-label hide">Password</label>
              <input
                v-model="password"
                type="password"
                required
                class="input-field"
                placeholder="Enter your password"
              />
            </div>

            <div
              v-if="error"
              class="muted-panel"
              style="margin-bottom: 0.75rem; background: #fff1f2; border: 1px solid #fecaca"
            >
              <p style="color: #991b1b; margin: 0">{{ error }}</p>
            </div>

            <div style="margin-bottom: 0.75rem">
              <button type="submit" :disabled="isLoading" class="btn-primary" style="width: 100%">
                {{ isLoading ? 'Logging in...' : 'Login' }}
              </button>
            </div>
          </form>

          <!--
          <div class="center-note" style="margin-bottom: 0.75rem; text-align: center">
            <button @click="showForgotPassword = !showForgotPassword" class="link-back">
              Forgot Password?
            </button>
          </div>
          -->
        </template>

        <!-- Password Reset Form -->
        <template v-if="showForgotPassword">
          <form @submit.prevent="handleSendResetLink">
            <h2 class="title-xl" style="font-size: 1.125rem; margin-bottom: 0.5rem">
              Reset Password
            </h2>
            <p style="margin-bottom: 1.5rem">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <div style="margin-bottom: 0.75rem">
              <label class="muted-text input-label">Email Address</label>
              <input
                v-model="resetEmail"
                type="email"
                required
                class="input-field"
                placeholder="Enter your email"
              />
            </div>

            <div
              v-if="resetError"
              class="muted-panel"
              style="margin-bottom: 0.75rem; background: #fff1f2; border: 1px solid #fecaca"
            >
              <p style="color: #991b1b; margin: 0">{{ resetError }}</p>
            </div>

            <div
              v-if="resetSuccess"
              class="muted-panel"
              style="margin-bottom: 0.75rem; background: #ecfdf5; border: 1px solid #bbf7d0"
            >
              <p style="color: #065f46; margin: 0">{{ resetSuccess }}</p>
            </div>

            <div style="margin-bottom: 0.75rem">
              <button
                type="submit"
                :disabled="isResettingPassword"
                class="btn-primary"
                style="width: 100%"
              >
                {{ isResettingPassword ? 'Sending...' : 'Send Reset Link' }}
              </button>
            </div>

            <div class="center-note" style="text-align: center">
              <p class="muted-text" style="margin: 0">
                Remember your password?
                <button @click="showForgotPassword = false" class="link-back">Back to Login</button>
              </p>
            </div>
          </form>
        </template>

        <!-- Demo Credentials and Footer -->
        <template v-if="!showForgotPassword">
          <div
            style="width: 100%; border-top: 1px solid var(--color-secondary); margin: 1rem 0"
          ></div>

          <div>
            <div style="margin-top: 0rem; padding-top: 0.4rem; margin-bottom: 0rem">
              <p
                style="
                  font-size: 0.85rem;
                  color: var(--neutral-500);
                  text-align: center;
                  margin-bottom: 0rem;
                "
              >
                Demo Credentials:
              </p>
              <div class="muted-panel" style="background: var(--color-bg)">
                <div style="font-size: 0.875rem; text-align: center">
                  <p style="color: var(--neutral-500); margin-bottom: 1rem">
                    joaosilva@doctor.com <br />
                    daniellecannape@doctor.com
                  </p>
                  <p style="color: var(--neutral-500); margin-bottom: 1rem">
                    Password: <br />demo123
                  </p>
                </div>
              </div>
            </div>
          </div>
        </template>

        <div
          style="margin-top: 0rem; padding-top: 0.25rem; border-top: 1px solid var(--border-border)"
        >
          <div class="center-note muted-text" style="font-size: 0.875rem; margin-top: 1rem">
            TeleRehabCP &copy; {{ new Date().getFullYear() }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { strapiService } from '../api/strapiService'
import { initializeData } from '../composables/useAppData'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)
const showForgotPassword = ref(false)
const resetEmail = ref('')
const resetError = ref('')
const resetSuccess = ref('')
const isResettingPassword = ref(false)

onMounted(() => {
  // If already logged in, redirect to dashboard
  const saved = localStorage.getItem('currentDoctor')
  if (saved) {
    router.push('/')
  }
})

const handleLogin = async () => {
  error.value = ''
  isLoading.value = true

  try {
    // Search doctor by email using Strapi
    const doctor = await strapiService.findDoctorByEmail(email.value)
    if (doctor && password.value === 'demo123') {
      login(doctor)
      await initializeData()

      console.log('Doctor logged in:', doctor) // Debug log

      router.push({ name: 'PlansPage' })
    } else {
      error.value = 'Invalid email or password'
    }
  } catch (e) {
    error.value = 'Login failed. Please try again.'
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const handleSendResetLink = async () => {
  resetError.value = ''
  resetSuccess.value = ''
  isResettingPassword.value = true

  try {
    // Fetch doctor by email from Strapi
    const doctor = await strapiService.findDoctorByEmail(resetEmail.value)
    if (!doctor) {
      resetError.value = 'Email not found in our system'
      return
    }

    resetSuccess.value = 'Reset link sent! Check your email for instructions.'

    setTimeout(() => {
      showForgotPassword.value = false
      resetEmail.value = ''
      resetSuccess.value = ''
    }, 2000)
  } catch (e) {
    resetError.value = 'Failed to send reset link. Please try again.'
    console.error(e)
  } finally {
    isResettingPassword.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.auth-inner {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
}

.logo-block {
  text-align: center;
  margin-bottom: 2rem;
}

.title-xl {
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.muted-panel {
  background: #f8fafc;
  border-radius: 8px;
  padding: 0.75rem;
}

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 16px 0 rgba(0, 0, 0, 0.06);
  padding: 2rem 1.5rem 1.5rem 1.5rem;
  margin-bottom: 1.5rem;
}

.input-field {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  background: #f9fafb;
  color: #222;
  outline: none;
  margin-bottom: 0.25rem;
  transition: border 0.2s;
}
.input-field:focus {
  border-color: var(--primary-500, #2563eb);
  background: #fff;
}

.link-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-600);
  cursor: pointer;
  border: 0;
  background: transparent;
  font-weight: 500;
}

.link-back:hover {
  color: var(--primary-700);
}

.center-note {
  text-align: center;
  margin-top: 0.75rem;
}

.font-mono {
  font-family: 'Courier New', Courier, monospace;
}

.btn-primary {
  box-shadow: none !important;
}

.btn-primary:hover,
.btn-primary:focus,
.btn-primary:active {
  box-shadow: none !important;
}

.input-label {
  display: block;
  margin-bottom: 0.25rem;
  padding-left: 0.75rem;
}
</style>
