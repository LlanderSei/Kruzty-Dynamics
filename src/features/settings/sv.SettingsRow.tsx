import React from 'react'

interface SettingsRowProps {
  icon: React.ReactNode
  title: string
  desc: string
  right?: React.ReactNode
  onClick?: () => void
  danger?: boolean
  accentIcon?: boolean
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  icon,
  title,
  desc,
  right,
  onClick,
  danger = false,
  accentIcon = false,
}) => (
  <div
    onClick={onClick}
    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${onClick ? 'cursor-pointer hover:border-[var(--color-accent)] active:scale-[0.99]' : ''}`}
    style={{
      backgroundColor: 'var(--color-bg-surface)',
      borderColor: 'var(--color-border)',
    }}
  >
    <div className="flex items-center gap-3 min-w-0">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{
          backgroundColor: accentIcon ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
          color: danger ? '#ef4444' : accentIcon ? 'var(--color-accent)' : 'var(--color-text-muted)',
        }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h4 className={`text-xs font-semibold leading-tight ${danger ? 'text-red-500' : ''}`}>{title}</h4>
        <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          {desc}
        </p>
      </div>
    </div>
    {right && <div className="shrink-0">{right}</div>}
  </div>
)