import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ConfigHeaderProps {
  title: string
  subtitle: string
  onBack: () => void
}

export const ConfigHeader: React.FC<ConfigHeaderProps> = ({ title, subtitle, onBack }) => {
  const { t } = useTranslation()

  return (
    <header
      className="shrink-0 px-4 pb-3 border-b z-20 backdrop-blur-md flex items-center gap-3"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
        paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
      }}
    >
      <button
        type="button"
        onClick={onBack}
        className="p-1.5 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
        style={{
          backgroundColor: 'var(--color-bg-elevated)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-base)',
        }}
        aria-label={t.subPages.buttons.back}
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        <h1 className="text-sm font-bold truncate">{title}</h1>
        <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          {subtitle}
        </p>
      </div>
    </header>
  )
}