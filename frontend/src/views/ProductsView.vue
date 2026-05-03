<script setup>
import { computed, onMounted, ref } from 'vue'
import http from '../api/http'
import AppNav from '../components/AppNav.vue'
import { useCartStore } from '../stores/cart'

const cart = useCartStore()

const products = ref([])
const loading = ref(false)
const listError = ref('')

const form = ref({
  name: '',
  price: '',
  stock: '',
})
const editingId = ref(null)
const saving = ref(false)
const deletingId = ref(null)
const formError = ref('')
const fieldErrors = ref({})

const isEditing = computed(() => editingId.value !== null)
const formTitle = computed(() => (isEditing.value ? 'Edit product' : 'New product'))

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

function resetForm() {
  editingId.value = null
  form.value = { name: '', price: '', stock: '' }
  formError.value = ''
  fieldErrors.value = {}
}

function startCreate() {
  resetForm()
}

function startEdit(product) {
  editingId.value = product.id
  form.value = {
    name: product.name,
    price: String(product.price),
    stock: String(product.stock),
  }
  formError.value = ''
  fieldErrors.value = {}
}

async function fetchProducts() {
  listError.value = ''
  loading.value = true
  try {
    const { data } = await http.get('/products')
    products.value = data
  } catch (e) {
    listError.value =
      e.response?.data?.message || 'Could not load products. Is the API running on port 8000?'
  } finally {
    loading.value = false
  }
}

async function saveProduct() {
  formError.value = ''
  fieldErrors.value = {}
  saving.value = true
  const payload = {
    name: form.value.name.trim(),
    price: Number(form.value.price),
    stock: Number.parseInt(String(form.value.stock), 10),
  }
  try {
    if (editingId.value) {
      await http.put(`/products/${editingId.value}`, payload)
    } else {
      await http.post('/products', payload)
    }
    await fetchProducts()
    resetForm()
  } catch (e) {
    if (e.response?.status === 422 && e.response?.data?.errors) {
      fieldErrors.value = flattenErrors(e.response.data.errors)
    }
    formError.value =
      e.response?.data?.message ||
      fieldErrors.value.name ||
      'Could not save product.'
  } finally {
    saving.value = false
  }
}

async function removeProduct(product) {
  if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) {
    return
  }
  deletingId.value = product.id
  try {
    await http.delete(`/products/${product.id}`)
    cart.removeLine(product.id)
    await fetchProducts()
  } catch (e) {
    listError.value = e.response?.data?.message || 'Could not delete product.'
  } finally {
    deletingId.value = null
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value))
}

onMounted(fetchProducts)
</script>

<template>
  <div class="layout">
    <AppNav>
      <template #subtitle>Manage catalog (CRUD)</template>
    </AppNav>

    <main class="main">
      <section class="panel">
        <div class="panel-head">
          <h2>{{ formTitle }}</h2>
          <button v-if="isEditing || form.name || form.price || form.stock" type="button" class="btn sm" @click="startCreate">
            Clear
          </button>
        </div>

        <form class="form-grid" @submit.prevent="saveProduct">
          <label class="field">
            <span>Name</span>
            <input v-model="form.name" type="text" required maxlength="255" />
            <span v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</span>
          </label>
          <label class="field">
            <span>Price</span>
            <input v-model="form.price" type="number" step="0.01" min="0" required />
            <span v-if="fieldErrors.price" class="field-error">{{ fieldErrors.price }}</span>
          </label>
          <label class="field">
            <span>Stock</span>
            <input v-model="form.stock" type="number" min="0" step="1" required />
            <span v-if="fieldErrors.stock" class="field-error">{{ fieldErrors.stock }}</span>
          </label>
          <div class="form-actions">
            <button type="submit" class="btn primary" :disabled="saving">
              {{ saving ? 'Saving…' : isEditing ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>

        <p v-if="formError" class="alert error" role="alert">{{ formError }}</p>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>Inventory</h2>
          <span v-if="loading" class="badge">Loading…</span>
        </div>

        <p v-if="listError" class="alert error" role="alert">{{ listError }}</p>

        <div v-else class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in products" :key="p.id">
                <td class="td-name">{{ p.name }}</td>
                <td>{{ formatMoney(p.price) }}</td>
                <td>{{ p.stock }}</td>
                <td class="td-actions">
                  <button type="button" class="btn sm" @click="startEdit(p)">Edit</button>
                  <button type="button" class="btn sm danger" :disabled="deletingId === p.id" @click="removeProduct(p)">
                    {{ deletingId === p.id ? '…' : 'Delete' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <p v-if="!loading && products.length === 0" class="empty">No products yet. Create one above.</p>
        </div>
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
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
  max-width: 1100px;
  margin: 0 auto;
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

.form-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 0.75rem;
  align-items: end;
}

@media (max-width: 900px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.field input {
  padding: 0.55rem 0.65rem;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #020617;
  color: #f8fafc;
}

.field-error {
  font-size: 0.78rem;
  color: #fecaca;
}

.form-actions {
  display: flex;
  align-items: flex-end;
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
  background: linear-gradient(180deg, #38bdf8, #0ea5e9);
  color: #0f172a;
}

.btn.danger {
  border-color: rgba(248, 113, 113, 0.35);
  color: #fecaca;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.alert {
  margin: 0.75rem 0 0;
  font-size: 0.9rem;
}

.alert.error {
  color: #fecaca;
}

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

.table th,
.table td {
  padding: 0.6rem 0.5rem;
  text-align: left;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.table th {
  color: #94a3b8;
  font-weight: 600;
  font-size: 0.8rem;
}

.td-name {
  font-weight: 600;
}

.td-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  justify-content: flex-end;
}

.empty {
  margin: 0.75rem 0 0;
  color: #94a3b8;
  font-size: 0.95rem;
}
</style>
