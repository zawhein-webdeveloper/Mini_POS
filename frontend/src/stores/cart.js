import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useCartStore = defineStore('cart', () => {
  /** @type {import('vue').Ref<Array<{ product: Record<string, unknown>, quantity: number }>>} */
  const lines = ref([])

  const total = computed(() =>
    lines.value.reduce((sum, line) => {
      const price = Number(line.product.price)
      return sum + price * line.quantity
    }, 0)
  )

  const itemCount = computed(() =>
    lines.value.reduce((n, line) => n + line.quantity, 0)
  )

  function findIndex(productId) {
    return lines.value.findIndex((l) => l.product.id === productId)
  }

  function addProduct(product) {
    const idx = findIndex(product.id)
    if (idx === -1) {
      lines.value.push({ product, quantity: 1 })
    } else {
      lines.value[idx].quantity += 1
    }
  }

  function setQuantity(productId, quantity) {
    const q = Math.max(0, Math.floor(Number(quantity)))
    const idx = findIndex(productId)
    if (idx === -1) {
      return
    }
    if (q === 0) {
      lines.value.splice(idx, 1)
    } else {
      lines.value[idx].quantity = q
    }
  }

  function removeLine(productId) {
    const idx = findIndex(productId)
    if (idx !== -1) {
      lines.value.splice(idx, 1)
    }
  }

  function clear() {
    lines.value = []
  }

  function toOrderPayload() {
    return lines.value.map((line) => ({
      product_id: line.product.id,
      quantity: line.quantity,
    }))
  }

  return {
    lines,
    total,
    itemCount,
    addProduct,
    setQuantity,
    removeLine,
    clear,
    toOrderPayload,
  }
})
