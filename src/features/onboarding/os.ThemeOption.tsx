import React from 'react'
import { Palette, ChevronRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface ThemeOptionProps {
  mode: string
  accentColor: string
  onOpen: () => void
}

export const ThemeOption: React.FC<ThemeOptionProps> = ({ mode, accentColor, onOpen }) => {
  const { t } = useTranslation()

  return (
    <div
      onClick={onOpen}
      className="w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-[0.99]"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className="p-2 rounded-lg shrink-0 mt-0.5"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            color: 'var(--color-accent)',
          }}
        >
          <Palette className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold">{t.onboarding.surface.userSection.themeTitle}</span>
          <p
            className="text-xs mt-0.5 capitalize leading-snug"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {mode === 'amoled'
              ? 'AMOLED (True Black)'
              : `${mode} Mode`}
          </p>
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        <span
          className="w-4 h-4 rounded-full border border-white/20"
          style={{ backgroundColor: accentColor }}
        />
        <ChevronRight className="w-4 h-4" style={{ color: 'var(--color-text-muted)' }} />
      </div>
    </div>
  )
}