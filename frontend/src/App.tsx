import { CheckCircle2 } from 'lucide-react'
import { InventoryProvider } from '@/context/InventoryContext'
import { useInventory } from '@/context/useInventory'
import { AdminDashboard } from '@/pages/AdminDashboard'
import { EncargadoDashboard } from '@/pages/EncargadoDashboard'
import { InstructorDashboard } from '@/pages/InstructorDashboard'
import { LoginPage } from '@/pages/LoginPage'

function AppRouter() {
  const { currentUser, toast } = useInventory()

  const renderPage = () => {
    if (!currentUser) return <LoginPage />
    if (currentUser.rol === 'Admin') return <AdminDashboard />
    if (currentUser.rol === 'Almacenista') return <EncargadoDashboard />
    return <InstructorDashboard />
  }

  return (
    <>
      {renderPage()}
      {toast ? (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={17} color="#4ade80" />
          <span>{toast}</span>
        </div>
      ) : null}
    </>
  )
}

export function App() {
  return (
    <InventoryProvider>
      <AppRouter />
    </InventoryProvider>
  )
}

export default App
