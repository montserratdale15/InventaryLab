import { useState } from 'react'
import type { ReactNode } from 'react'
import { Bell, ChevronDown, LogOut, Menu, Search } from 'lucide-react'
import { BrandLogoIcon } from '@/components/SenaLogo'
import { useInventory } from '@/context/useInventory'
import type { RolUsuario } from '@/types'

export interface NavItem {
  id: string
  label: string
  icon: ReactNode
}

interface AppShellProps {
  brandSubtitle?: string
  navItems: NavItem[]
  activeNav: string
  onSelectNav: (id: string) => void
  topbarTitle?: string
  topbarSubtitle?: string
  pageTitle?: string
  pageSubtitle?: string
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (val: string) => void
  pageHeaderRight?: ReactNode
  showTopbarBell?: boolean
  showOnlineDot?: boolean
  children: ReactNode
}

export function AppShell({
  brandSubtitle,
  navItems,
  activeNav,
  onSelectNav,
  topbarTitle,
  topbarSubtitle,
  pageTitle,
  pageSubtitle,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  pageHeaderRight,
  showTopbarBell = true,
  showOnlineDot = true,
  children,
}: AppShellProps) {
  const { currentUser, logout, switchRole, showToast } = useInventory()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  if (!currentUser) return null

  const roles: { rol: RolUsuario; label: string }[] = [
    { rol: 'Admin', label: 'Admin View' },
    { rol: 'Almacenista', label: 'Centro de Acopio' },
    { rol: 'Instructor', label: 'Instructor View' },
  ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Abrir menú"
          >
            <Menu size={18} />
          </button>

          <div className="topbar-brand">
            <BrandLogoIcon size={32} />
            <div>
              <div className="sidebar-brand-title">InventoryLab</div>
              {brandSubtitle ? <div className="sidebar-brand-sub">{brandSubtitle}</div> : null}
            </div>
          </div>

          {topbarTitle ? (
            <div className="topbar-context">
              <div className="topbar-title">{topbarTitle}</div>
              {topbarSubtitle ? <div className="topbar-subtitle">{topbarSubtitle}</div> : null}
            </div>
          ) : null}
        </div>

        <div className="topbar-right">
          <div style={{ position: 'relative' }}>
            <div
              className="user-pill"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setUserMenuOpen((prev) => !prev)
              }}
            >
              <div className="user-pill-info">
                <div className="user-pill-role">{currentUser.rolLabel}</div>
                <div className="user-pill-name">{currentUser.nombre}</div>
              </div>
              <div
                className="avatar-circle"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {currentUser.iniciales}
              </div>
              <ChevronDown size={14} color="#6b7280" />
            </div>

            {userMenuOpen ? (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 8px)',
                  width: 220,
                  background: '#ffffff',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  boxShadow: 'var(--shadow-modal)',
                  padding: 8,
                  zIndex: 40,
                }}
              >
                <div
                  style={{
                    padding: '6px 8px 8px',
                    borderBottom: '1px solid #f1f5f9',
                    marginBottom: 6,
                    fontSize: 12,
                    color: '#6b7280',
                  }}
                >
                  {currentUser.email}
                </div>
                {roles.map((r) => (
                  <button
                    key={r.rol}
                    type="button"
                    className={`role-switch-btn ${currentUser.rol === r.rol ? 'active' : ''}`}
                    style={{ width: '100%' }}
                    onClick={() => {
                      switchRole(r.rol)
                      setUserMenuOpen(false)
                    }}
                  >
                    <span>{r.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="role-switch-btn"
                  style={{ width: '100%', color: '#b91c1c', marginTop: 4 }}
                  onClick={logout}
                >
                  <span>Cerrar sesión</span>
                </button>
              </div>
            ) : null}
          </div>

          {showTopbarBell ? (
            <button
              type="button"
              className="icon-btn"
              title="Notificaciones"
              onClick={() => showToast('Todas las notificaciones están al día')}
            >
              <Bell size={16} />
            </button>
          ) : null}
          {showOnlineDot ? <span className="online-dot" title="Sistema en línea" /> : null}
        </div>
      </header>

      <div className="app-layout">
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav" aria-label="Navegación principal">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-item ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectNav(item.id)
                  setSidebarOpen(false)
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="role-switcher-box">
              <div className="role-switcher-title">Cambiar vista de rol</div>
              <div className="role-switcher-btns">
                {roles.map((r) => (
                  <button
                    key={r.rol}
                    type="button"
                    className={`role-switch-btn ${currentUser.rol === r.rol ? 'active' : ''}`}
                    onClick={() => switchRole(r.rol)}
                  >
                    <span>{r.label}</span>
                    {currentUser.rol === r.rol ? <span className="online-dot" /> : null}
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="sidebar-item" onClick={logout}>
              <LogOut size={16} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>

        <div className="main-area">
          <main className="page-content">
            {(pageTitle || onSearchChange || pageHeaderRight) && (
              <div className="page-header-row">
                <div>
                  {pageTitle ? <h2 className="page-title">{pageTitle}</h2> : null}
                  {pageSubtitle ? <p className="page-subtitle">{pageSubtitle}</p> : null}
                </div>

                <div className="page-header-actions">
                  {onSearchChange ? (
                    <div className="topbar-search">
                      <Search size={15} className="topbar-search-icon" />
                      <input
                        type="search"
                        placeholder={searchPlaceholder ?? 'Buscar...'}
                        value={searchValue ?? ''}
                        onChange={(e) => onSearchChange(e.target.value)}
                      />
                    </div>
                  ) : null}
                  {pageHeaderRight}
                </div>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
