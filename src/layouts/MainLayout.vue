<template>
  <div class="layout-root">
    <!-- Header -->
    <header class="layout-header">
      <div class="layout-header-inner">
        <h1 class="layout-logo">MediPlan</h1>

        <button
          class="profile-button"
          @click="showProfileModal = true"
          title="Profile"
        >
          <svg class="profile-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-4 7a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7Z"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>

      <nav class="layout-nav">
  <RouterLink to="/app/plans" class="nav-link" active-class="nav-link-active">
    Plans
  </RouterLink>
  <RouterLink to="/app/patients" class="nav-link" active-class="nav-link-active">
    Patients
  </RouterLink>
  <RouterLink to="/app/exercises" class="nav-link" active-class="nav-link-active">
    Exercises
  </RouterLink>
</nav>
    </header>

    <!-- Contenido principal -->
    <main class="layout-main">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="layout-footer">
      <p>Developed at FCTUC {{ currentYear }}</p>
    </footer>

    <!-- Modal de perfil -->
    <ProfileModal v-if="showProfileModal" @close="showProfileModal = false" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ProfileModal from '../components/ProfileModal.vue'
import { onMounted, onUnmounted } from "vue";

let handleScroll: any;

onMounted(() => {
  const header = document.querySelector(".layout-header");

  handleScroll = () => {
    if (window.scrollY > 10) header?.classList.add("scrolled");
    else header?.classList.remove("scrolled");
  };

  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
const showProfileModal = ref(false)
const currentYear = new Date().getFullYear()
</script>

<style>
/* ===== VARIABLES DE COLOR ===== */
:root {
  --blue-dark: #0a3d62;
  --blue: #1e90ff;
  --blue-light: #cfe8ff;
  --blue-hover: #186fce;

  --gray-light: #f5f7fa;
  --text-light: #ffffff;
  --text-dark: #0a0a0a;
}

/* ===== RESET ===== */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "Inter", sans-serif;
}

body {
  background-color: var(--gray-light);
  color: var(--text-dark);
}

/* ===== LAYOUT ROOT ===== */
.layout-root {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
}

/* ===== HEADER STICKY ===== */
.layout-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: var(--blue-dark);
  color: var(--text-light);
  width: 100%;
  padding: 1.2rem 2rem;
  box-shadow: 0 3px 8px rgba(0,0,0,0.25);

  transition: background 0.3s ease, padding 0.3s ease;
}

/* Encoge suavemente al hacer scroll */
.layout-header.scrolled {
  padding: 0.6rem 2rem;
  background: #063253;
}

.layout-header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* ===== PROFILE BUTTON (icono con círculo) ===== */
.profile-button {
  background: var(--blue-hover);
  border: 2px solid var(--text-light);
  border-radius: 50%;
  width: 40px;
  height: 40px;

  display: flex;
  align-items: center;
  justify-content: center;

  cursor: pointer;
  transition: background 0.3s ease, transform 0.2s ease;
}

.profile-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.profile-icon {
  width: 22px;
  height: 22px;
  stroke: var(--text-light);
}

/* ===== NAV - centrado y ocupando toda la fila ===== */
.layout-nav {
  margin-top: 1rem;

  display: flex;
  justify-content: center;       /* CENTRA el menú */
  gap: 4rem;

  width: 100%;
}

/* ENLACES DEL MENÚ */
.nav-link {
  color: var(--blue-light);
  text-decoration: none;
  font-size: 1.2rem;
  font-weight: 600;

  padding-bottom: 5px;
  border-bottom: 3px solid transparent;

  transition: border-color 0.25s ease, color 0.25s ease, transform 0.25s ease;
}

.nav-link:hover {
  color: var(--text-light);
  transform: translateY(-2px);
}

.nav-link-active {
  color: var(--text-light);
  border-color: var(--text-light);
}

/* ===== MAIN ===== */
.layout-main {
  flex: 1;
  width: 100%;
  padding: 2.5rem;

  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ===== FOOTER ===== */
.layout-footer {
  background: var(--blue-dark);
  color: var(--text-light);
  text-align: center;
  padding: 1rem;
  margin-top: auto;
}
/* Scrollbar global en claro */
html, body {
  scrollbar-width: thin;
  scrollbar-color: #9ca3af #e5e7eb;
}

html::-webkit-scrollbar,
body::-webkit-scrollbar {
  width: 8px;
}

html::-webkit-scrollbar-track,
body::-webkit-scrollbar-track {
  background: #e5e7eb;
}

html::-webkit-scrollbar-thumb,
body::-webkit-scrollbar-thumb {
  background-color: #9ca3af;
  border-radius: 4px;
}

</style>
