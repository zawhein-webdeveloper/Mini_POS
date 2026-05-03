<script setup>
import { onMounted, ref } from 'vue'
import http from '../api/http'
import AppNav from '../components/AppNav.vue'

const orders = ref([])
const loading = ref(false)
const errorMessage = ref('')

async function fetchOrders() {
  errorMessage.value = ''
  loading.value = true
  try {
    const { data } = await http.get('/orders')
    orders.value = data
  } catch (e) {
    errorMessage.value =
      e.response?.data?.message || 'Could not load orders. Is the API running on port 8000?'
  } finally {
    loading.value = false
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value))
}

function formatWhen(iso) {
  if (!iso) {
    return '—'
  }
  const d = new Date(iso)
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

function lineSubtotal(item) {
  return Number(item.price) * Number(item.quantity)
}

onMounted(fetchOrders)
</script>

<template>
  <div class="layout">
    <AppNav>
      <template #subtitle>Your order history</template>
    </AppNav>

    <main class="main">
      <section class="panel">
        <div class="panel-head">
          <h2>Orders</h2>
          <span v-if="loading" class="badge">Loading…</span>
          <button v-else type="button" class="btn sm" @click="fetchOrders">Refresh</button>
        </div>

        <p v-if="errorMessage" class="alert error" role="alert">{{ errorMessage }}</p>

        <p v-else-if="!loading && orders.length === 0" class="empty">No orders yet. Place one from Sell.</p>

        <ul v-else class="order-list">
          <li v-for="order in orders" :key="order.id" class="order-card">
            <div class="order-top">
              <div>
                <div class="order-id">Order #{{ order.id }}</div>
                <div class="order-meta">{{ formatWhen(order.created_at) }}</div>
              </div>
              <div class="order-total">{{ formatMoney(order.total_price) }}</div>
            </div>

            <table class="lines" aria-label="Order line items">
              <thead>
                <tr>
                  <th>Product</th>
                  <th class="num">Qty</th>
                  <th class="num">Unit</th>
                  <th class="num">Line</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.id">
                  <td>{{ item.product?.name ?? 'Product #' + item.product_id }}</td>
                  <td class="num">{{ item.quantity }}</td>
                  <td class="num">{{ formatMoney(item.price) }}</td>
                  <td class="num">{{ formatMoney(lineSubtotal(item)) }}</td>
                </tr>
              </tbody>
            </table>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background: #0b1220;
  color: #e2e8f0;
}

.main {
  max-width: 900px;
  margin: 0 auto;
  padding: 1.25rem;
}

.panel {
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 12px;
  padding: 1rem 1.1rem 1.25rem;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
}

.panel-head h2 {
  margin: 0;
  font-size: 1.1rem;
  flex: 1;
}

.badge {
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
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

.btn.sm {
  font-size: 0.85rem;
}

.alert {
  margin: 0 0 0.75rem;
  font-size: 0.9rem;
  color: #fecaca;
}

.empty {
  margin: 0;
  color: #94a3b8;
  font-size: 0.95rem;
}

.order-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-card {
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 10px;
  padding: 0.85rem 1rem;
  background: rgba(2, 6, 23, 0.45);
}

.order-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.65rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.order-id {
  font-weight: 700;
  letter-spacing: -0.02em;
}

.order-meta {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.15rem;
}

.order-total {
  font-weight: 700;
  font-size: 1.05rem;
  color: #86efac;
  white-space: nowrap;
}

.lines {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.lines th {
  text-align: left;
  color: #94a3b8;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 0.35rem 0.5rem 0.5rem 0;
}

.lines td {
  padding: 0.45rem 0.5rem 0.45rem 0;
  border-top: 1px solid rgba(148, 163, 184, 0.08);
}

.lines .num {
  text-align: right;
  white-space: nowrap;
}
</style>
