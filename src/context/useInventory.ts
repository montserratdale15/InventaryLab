import { useContext } from 'react'
import { InventoryContext } from '@/context/inventoryContextStore'

export function useInventory() {
  const ctx = useContext(InventoryContext)
  if (!ctx) {
    throw new Error('useInventory debe usarse dentro de InventoryProvider')
  }
  return ctx
}
