import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, Lock, LogIn, QrCode, ScanLine, User } from 'lucide-react'
import { Modal } from '@/components/Modal'
import { SenaEmblem } from '@/components/SenaLogo'
import { useInventory } from '@/context/useInventory'
import type { RolUsuario } from '@/types'

export function LoginPage() {
  const { loginWithCredentials, loginAsRole } = useInventory()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const res = loginWithCredentials(identifier, password)
    if (!res.ok) {
      setError(res.error ?? 'Credenciales inválidas')
    } else {
      setError(null)
    }
  }

  const handleQuickRole = (rol: RolUsuario) => {
    setError(null)
    loginAsRole(rol)
  }

  return (
    <div className="login-shell">
      {/* Ondas geométricas verdes SENA al costado derecho, fieles al mockup */}
      <svg
        className="login-bg-waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="senaWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D7A5F" />
            <stop offset="55%" stopColor="#2E9D44" />
            <stop offset="100%" stopColor="#39A900" />
          </linearGradient>
          <linearGradient id="senaWaveGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#007832" />
            <stop offset="100%" stopColor="#39A900" />
          </linearGradient>
        </defs>
        <path
          d="M920,0 C1080,160 1160,290 1250,430 C1340,570 1230,760 1020,900 L1440,900 L1440,0 Z"
          fill="url(#senaWaveGrad)"
        />
        <path
          d="M1110,0 C1240,140 1290,260 1350,410 C1400,540 1310,730 1140,900 L1440,900 L1440,0 Z"
          fill="url(#senaWaveGrad2)"
          opacity="0.88"
        />
        <path
          d="M1260,120 C1370,280 1410,490 1240,760 L1440,760 L1440,120 Z"
          fill="#4CC316"
          opacity="0.35"
        />
      </svg>

      <div className="login-card">
        <div className="login-logo-wrap">
          <SenaEmblem size={58} />
          <h1 className="login-title">Bienvenido</h1>
          <p className="login-subtitle">Inicia sesión para acceder al sistema</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <span className="login-field-icon">
              <User size={18} />
            </span>
            <input
              type="text"
              className="login-input"
              placeholder="Usuario o correo electrónico"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <span className="login-field-icon">
              <Lock size={18} />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              className="login-input"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="login-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            >
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>

          {error ? (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                borderRadius: 8,
                padding: '8px 12px',
                fontSize: 12.5,
                marginBottom: 12,
              }}
            >
              {error}
            </div>
          ) : null}

          <div className="login-options-row">
            <label className="login-checkbox-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Recordar sesión</span>
            </label>

            <button
              type="button"
              className="login-forgot-link"
              onClick={() => setForgotOpen(true)}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button type="submit" className="login-submit-btn">
            <LogIn size={19} />
            <span>Ingresar</span>
          </button>
        </form>

        <div className="login-divider">o</div>

        <button type="button" className="login-qr-btn" onClick={() => setQrOpen(true)}>
          <QrCode size={19} />
          <span>Escanear con QR</span>
        </button>

        <div className="login-demo-roles">
          <div className="login-demo-label">Acceso rápido por perfil (Demo Mockups)</div>
          <div className="login-demo-grid">
            <button
              type="button"
              className="login-demo-pill"
              onClick={() => handleQuickRole('Admin')}
            >
              Admin View
            </button>
            <button
              type="button"
              className="login-demo-pill"
              onClick={() => handleQuickRole('Almacenista')}
            >
              Centro Acopio
            </button>
            <button
              type="button"
              className="login-demo-pill"
              onClick={() => handleQuickRole('Instructor')}
            >
              Instructor
            </button>
          </div>
        </div>

        <div className="login-footer">
          <span>Aprende más</span>
          <span className="login-footer-dot" />
          <span>Construye futuro</span>
        </div>
      </div>

      <Modal
        open={qrOpen}
        title="Autenticación con Carnet Digital QR"
        onClose={() => setQrOpen(false)}
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setQrOpen(false)}>
            Cancelar
          </button>
        }
      >
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <div
            style={{
              width: 140,
              height: 140,
              margin: '0 auto 14px',
              borderRadius: 14,
              border: '2px dashed #39a900',
              background: '#eef8e8',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              color: '#007832',
            }}
          >
            <ScanLine size={46} />
            <span style={{ fontSize: 12, fontWeight: 700 }}>Lector QR Activo</span>
          </div>
          <p style={{ margin: '0 0 14px', color: '#4b5563', fontSize: 13 }}>
            Selecciona un carnet institucional SENA para simular la lectura QR e ingresar al panel
            correspondiente:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQrOpen(false)
                handleQuickRole('Admin')
              }}
            >
              QR Carnet · Carlos Mendoza (Administrador)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQrOpen(false)
                handleQuickRole('Almacenista')
              }}
            >
              QR Carnet · Sofía Torres (Encargado de Acopio)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQrOpen(false)
                handleQuickRole('Instructor')
              }}
            >
              QR Carnet · Ing. Andrés Beltrán (Instructor)
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={forgotOpen}
        title="Recuperación de contraseña"
        onClose={() => setForgotOpen(false)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setForgotOpen(false)}>
            Entendido
          </button>
        }
      >
        <p style={{ margin: 0, color: '#374151', fontSize: 13.5 }}>
          Para restablecer tu clave institucional de <strong>InventoryLab SENA</strong>, contacta al
          Administrador del Centro de Acopio o usa tu carnet QR institucional para ingreso directo.
        </p>
      </Modal>
    </div>
  )
}
