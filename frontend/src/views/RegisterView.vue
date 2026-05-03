<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const loading = ref(false)
const errorMessage = ref('')
const fieldErrors = ref({})

function flattenErrors(errors) {
  const out = {}
  if (!errors || typeof errors !== 'object') {
    return out
  }
  for (const [key, messages] of Object.entries(errors)) {
    out[key] = Array.isArray(messages) ? messages[0] : String(messages)
  }
  return out
}

async function onSubmit() {
  errorMessage.value = ''
  fieldErrors.value = {}
  loading.value = true
  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.replace(redirect || '/dashboard')
  } catch (e) {
    if (e.response?.status === 422 && e.response?.data?.errors) {
      fieldErrors.value = flattenErrors(e.response.data.errors)
    }
    errorMessage.value =
      e.response?.data?.message ||
      fieldErrors.value.email ||
      'Unable to create account. Please review the form.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <div class="card">
      <h1>Create account</h1>
      <p class="muted">Register for Mini POS</p>

      <form class="form" @submit.prevent="onSubmit">
        <label class="field">
          <span>Name</span>
          <input v-model="name" type="text" required autocomplete="name" placeholder="Jane Doe" />
          <span v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</span>
        </label>
        <label class="field">
          <span>Email</span>
          <input v-model="email" type="email" required autocomplete="email" placeholder="you@example.com" />
          <span v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</span>
        </label>
        <label class="field">
          <span>Password</span>
          <input
            v-model="password"
            type="password"
            required
            autocomplete="new-password"
            placeholder="••••••••"
          />
          <span v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</span>
        </label>
        <label class="field">
          <span>Confirm password</span>
          <input
            v-model="passwordConfirmation"
            type="password"
            required
            autocomplete="new-password"
            placeholder="••••••••"
          />
        </label>

        <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

        <button class="btn primary" type="submit" :disabled="loading">
          {{ loading ? 'Creating account…' : 'Register' }}
        </button>

        <p class="footer-link">
          Already have an account?
          <RouterLink to="/login">Sign in</RouterLink>
        </p>
      </form>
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
}

h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
}

.muted {
  margin: 0 0 1.5rem;
  color: #94a3b8;
  font-size: 0.95rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.field input {
  padding: 0.65rem 0.75rem;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #020617;
  color: #f8fafc;
  outline: none;
}

.field input:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}

.field-error {
  font-size: 0.8rem;
  color: #fecaca;
}

.error {
  margin: 0;
  color: #fecaca;
  font-size: 0.9rem;
}

.btn {
  margin-top: 0.25rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.btn.primary {
  background: linear-gradient(180deg, #38bdf8, #0ea5e9);
  color: #0f172a;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.footer-link {
  margin: 0;
  text-align: center;
  font-size: 0.9rem;
  color: #94a3b8;
}

.footer-link a {
  color: #7dd3fc;
  text-decoration: none;
  font-weight: 600;
}

.footer-link a:hover {
  text-decoration: underline;
}
</style>
