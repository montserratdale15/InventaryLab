export function SenaEmblem({ size = 54 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Cabezas estilizadas SENA */}
      <circle cx="25" cy="18" r="6" stroke="#182B23" strokeWidth="3.2" />
      <circle cx="40" cy="18" r="5.5" stroke="#182B23" strokeWidth="3.2" />
      {/* Brazos / arcos de unidad */}
      <path
        d="M12 46C12 35.5 18.2 29 25.5 29C32.8 29 36 33.5 38 40"
        stroke="#182B23"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M30 46C31.5 36.5 35.8 30 42.5 30C48.5 30 52 35.5 52 46"
        stroke="#39A900"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BrandLogoIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#EEF8E8" />
      <circle cx="18" cy="10" r="3.2" fill="#39A900" />
      <path
        d="M10 15.5H26M18 15.5V28M12.5 28L18 20L23.5 28"
        stroke="#007832"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
