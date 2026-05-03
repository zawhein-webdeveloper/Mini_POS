<script setup>
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const target = auth.isAuthenticated ? '/dashboard' : '/login'
const actionText = auth.isAuthenticated ? 'Go to dashboard' : 'Sign in'
</script>

<template>
  <div class="page not-found">
    <div class="card">
      <h1>404</h1>
      <p class="subtitle">The page you are looking for cannot be found.</p>
      <p class="help">Please check the URL or return to the app.</p>
      <RouterLink :to="target" class="btn primary">{{ actionText }}</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: radial-gradient(1200px 600px at 20% 0%, #1e3a5f 0%, #0f172a 55%, #020617 100%);
}

.card {
  width: min(420px, 100%);
  background: #0b1220;
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45);
  text-align: center;
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 3rem;
}

.subtitle {
  margin: 0 0 0.75rem;
  color: #cbd5e1;
  font-size: 1rem;
}

.help {
  margin: 0 1rem 1.5rem;
  color: #94a3b8;
}

.btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  color: #0f172a;
  background: linear-gradient(180deg, #38bdf8, #0ea5e9);
}
</style>
