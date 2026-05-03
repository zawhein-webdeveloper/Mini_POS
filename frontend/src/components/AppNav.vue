<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await auth.logout()
  await router.replace('/login')
}
</script>

<template>
  <header class="top">
    <div class="brand">
      <RouterLink to="/dashboard" class="logo-link"><span class="logo">Mini POS</span></RouterLink>
      <nav class="nav" aria-label="Main">
        <RouterLink to="/dashboard" class="nav-link" active-class="active">Sell</RouterLink>
        <RouterLink to="/products" class="nav-link" active-class="active">Products</RouterLink>
        <RouterLink to="/orders" class="nav-link" active-class="active">Orders</RouterLink>
      </nav>
      <span class="sub">
        <slot name="subtitle">Workspace</slot>
      </span>
    </div>
    <button type="button" class="btn ghost" @click="handleLogout">Logout</button>
  </header>
</template>

<style scoped>
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(2, 6, 23, 0.65);
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 1;
}

.brand {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.logo-link {
  text-decoration: none;
  color: inherit;
}

.logo {
  font-weight: 700;
  letter-spacing: -0.03em;
}

.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.nav-link {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  text-decoration: none;
  color: #94a3b8;
  border: 1px solid transparent;
}

.nav-link:hover {
  color: #e2e8f0;
}

.nav-link.active {
  color: #38bdf8;
  border-color: rgba(56, 189, 248, 0.35);
  background: rgba(56, 189, 248, 0.08);
}

.sub {
  font-size: 0.8rem;
  color: #94a3b8;
}

.btn {
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.9);
  color: #e2e8f0;
  padding: 0.45rem 0.75rem;
  cursor: pointer;
  font-weight: 600;
}

.btn.ghost {
  background: transparent;
}
</style>
