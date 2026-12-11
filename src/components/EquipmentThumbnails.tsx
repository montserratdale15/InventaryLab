export function EquipmentThumbnail({
  variant,
}: {
  variant: 'fluke' | 'ponchadora' | 'multimetro' | 'certificadores' | 'bobina' | 'herramientas'
}) {
  switch (variant) {
    case 'fluke':
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="7" y="4" width="14" height="26" rx="3" fill="#F59E0B" stroke="#B45309" strokeWidth="1.4" />
          <rect x="9.5" y="7" width="9" height="8" rx="1.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.2" />
          <circle cx="14" cy="20" r="2.2" fill="#1E293B" />
          <rect x="23" y="8" width="6" height="18" rx="2" fill="#334155" />
          <path d="M21 24H23" stroke="#EF4444" strokeWidth="1.8" />
        </svg>
      )
    case 'ponchadora':
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M9 28L17 15L21 17L13 30" stroke="#EA580C" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M27 28L19 15L15 17L23 30" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M15 15L18 6L21 15Z" fill="#64748B" />
          <circle cx="18" cy="15.5" r="2" fill="#CBD5E1" />
        </svg>
      )
    case 'multimetro':
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="9" y="4" width="18" height="28" rx="3.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.4" />
          <rect x="12" y="7" width="12" height="7" rx="1.2" fill="#D1FAE5" stroke="#065F46" strokeWidth="1.1" />
          <circle cx="18" cy="20" r="4.2" fill="#1F2937" />
          <path d="M18 20L20.5 17.5" stroke="#F9FAFB" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="13.5" cy="28" r="1.4" fill="#DC2626" />
          <circle cx="18" cy="28" r="1.4" fill="#111827" />
          <circle cx="22.5" cy="28" r="1.4" fill="#111827" />
        </svg>
      )
    case 'certificadores':
      return (
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="5" y="10" width="26" height="19" rx="3" fill="#1E3A8A" />
          <rect x="5" y="10" width="26" height="7" rx="2.5" fill="#2563EB" />
          <path d="M13 10V7.5C13 6.7 13.7 6 14.5 6H21.5C22.3 6 23 6.7 23 7.5V10" stroke="#1E293B" strokeWidth="2" />
          <rect x="14" y="16" width="8" height="3" rx="1" fill="#FACC15" />
          <circle cx="11" cy="23" r="2" fill="#93C5FD" />
        </svg>
      )
    case 'bobina':
      return (
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="10" rx="11" ry="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.3" />
          <rect x="9" y="11" width="18" height="14" fill="#3B82F6" />
          <path d="M9 15H27M9 19H27M9 23H27" stroke="#1D4ED8" strokeWidth="1.4" />
          <ellipse cx="18" cy="26" rx="11" ry="4" fill="#94A3B8" stroke="#475569" strokeWidth="1.3" />
          <ellipse cx="18" cy="10" rx="4" ry="1.5" fill="#475569" />
        </svg>
      )
    case 'herramientas':
      return (
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M10 29L14 14L17 15L13 29" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22 29L18 14L15 15L19 29" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M14 14L16 6L18 14Z" fill="#64748B" />
          <rect x="24" y="7" width="3" height="22" rx="1.2" fill="#475569" />
          <rect x="23" y="19" width="5" height="10" rx="1.5" fill="#F59E0B" />
        </svg>
      )
  }
}
