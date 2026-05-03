<script setup>
import { onMounted, ref } from 'vue'
import http from '../api/http'
import AppNav from '../components/AppNav.vue'
import { useCartStore } from '../stores/cart'

const cart = useCartStore()

const products = ref([])
const loadingProducts = ref(false)
const productsError = ref('')

const placingOrder = ref(false)
const orderError = ref('')
const orderSuccess = ref('')

async function fetchProducts() {
  productsError.value = ''
  loadingProducts.value = true
  try {
    const { data } = await http.get('/products')
    products.value = data
  } catch (e) {
    productsError.value =
      e.response?.data?.message || 'Could not load products. Is the API running on port 8000?'
  } finally {
    loadingProducts.value = false
  }
}

async function placeOrder() {
  orderError.value = ''
  orderSuccess.value = ''
  if (cart.lines.length === 0) {
    orderError.value = 'Your cart is empty.'
    return
  }
  placingOrder.value = true
  try {
    await http.post('/orders', { items: cart.toOrderPayload() })
    orderSuccess.value = 'Order placed successfully.'
    cart.clear()
  } catch (e) {
    const msg =
      e.response?.data?.message ||
      e.response?.data?.errors?.items?.[0] ||
      'Could not place order.'
    orderError.value = msg
  } finally {
    placingOrder.value = false
  }
}

onMounted(fetchProducts)

function formatMoney(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value))
}
</script>

<template>
  <div class="layout">
    <AppNav>
      <template #subtitle>Checkout &amp; cart</template>
    </AppNav>

    <main class="grid">
      <section class="panel">
        <div class="panel-head">
          <h2>Products</h2>
          <span v-if="loadingProducts" class="badge">Loading…</span>
        </div>

        <p v-if="productsError" class="alert error" role="alert">{{ productsError }}</p>

        <ul v-else class="product-list">
          <li v-for="p in products" :key="p.id" class="product-row">
            <div>
              <div class="name">{{ p.name }}</div>
              <div class="meta">
                {{ formatMoney(p.price) }} · <span class="stock">{{ p.stock }} in stock</span>
              </div>
            </div>
            <button type="button" class="btn sm" @click="cart.addProduct(p)">Add</button>
          </li>
        </ul>
      </section>

      <aside class="panel cart">
        <div class="panel-head">
          <h2>Cart</h2>
          <span class="badge muted">{{ cart.itemCount }} items</span>
        </div>

        <p v-if="cart.lines.length === 0" class="empty">No items yet. Add products from the list.</p>

        <ul v-else class="cart-lines">
          <li v-for="line in cart.lines" :key="line.product.id" class="cart-line">
            <div>
              <div class="name">{{ line.product.name }}</div>
              <div class="meta">{{ formatMoney(line.product.price) }} each</div>
            </div>
            <div class="qty">
              <input
                :value="line.quantity"
                type="number"
                min="1"
                class="qty-input"
                @change="cart.setQuantity(line.product.id, $event.target.value)"
              />
              <button type="button" class="link" @click="cart.removeLine(line.product.id)">Remove</button>
            </div>
          </li>
        </ul>

        <div class="cart-footer">
          <div class="total-row">
            <span>Total</span>
            <strong>{{ formatMoney(cart.total) }}</strong>
          </div>

          <p v-if="orderError" class="alert error" role="alert">{{ orderError }}</p>
          <p v-if="orderSuccess" class="alert ok" role="status">{{ orderSuccess }}</p>

          <button
            type="button"
            class="btn primary block"
            :disabled="placingOrder || cart.lines.length === 0"
            @click="placeOrder"
          >
            {{ placingOrder ? 'Placing order…' : 'Place order' }}
          </button>
        </div>
      </aside>
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background: #0b1220;
  color: #e2e8f0;
}

.grid {
  display: grid;
  grid-template-columns: 1fr min(380px, 100%);
  gap: 1rem;
  padding: 1.25rem;
  align-items: start;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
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
  margin-bottom: 0.75rem;
}

.panel-head h2 {
  margin: 0;
  font-size: 1.1rem;
}

.badge {
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
}

.badge.muted {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
}

.product-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.product-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.75rem;
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.08);
}

.name {
  font-weight: 600;
}

.meta {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.15rem;
}

.stock {
  color: #86efac;
}

.cart-lines {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.cart-line {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.08);
}

.cart-line:last-child {
  border-bottom: none;
}

.qty {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.35rem;
}

.qty-input {
  width: 4rem;
  padding: 0.35rem 0.45rem;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #020617;
  color: #f8fafc;
}

.link {
  background: none;
  border: none;
  color: #fca5a5;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0;
}

.empty {
  color: #94a3b8;
  font-size: 0.95rem;
  margin: 0.25rem 0 1rem;
}

.cart-footer {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 1.05rem;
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

.btn.primary {
  border: none;
  background: linear-gradient(180deg, #34d399, #10b981);
  color: #052e1d;
}

.btn.block {
  width: 100%;
  padding: 0.75rem 1rem;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.alert {
  margin: 0 0 0.65rem;
  font-size: 0.9rem;
}

.alert.error {
  color: #fecaca;
}

.alert.ok {
  color: #bbf7d0;
}
</style>
