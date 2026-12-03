import React from 'react'
import { HelpCircle } from 'lucide-react'
import { Select } from '../../components/Select'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'
import type { MediaActivityTypeMode } from '../../types'

interface TypeResolutionCardProps {
  mode: MediaActivityTypeMode
  overrideCount: number
  cyclingCount: number
  onModeChange: (value: MediaActivityTypeMode) => void
  onOpenPicker: (kind: 'override' | 'cycling') => void
  onHelp: () => void
}

export const TypeResolutionCard: React.FC<TypeResolutionCardProps> = ({
  mode,
  overrideCount,
  cyclingCount,
  onModeChange,
  onOpenPicker,
  onHelp,
}) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.typeResolution.title}</span>
          <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.media.presenceConfig.typeResolution.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={onHelp}
          className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          title={t.subPages.media.presenceConfig.typeResolution.modal.title}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      <Select
        value={mode}
        onChange={e => onModeChange(e.target.value as MediaActivityTypeMode)}
        fullWidth={true}
      >
        <option value="auto-adaptive">{t.choices.typeResolution.autoAdaptive}</option>
        <option value="app-profile-override">{t.choices.typeResolution.profileOverride}</option>
        <option value="per-app">{t.choices.typeResolution.perApp}</option>
      </Select>

      {mode === 'per-app' && (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => onOpenPicker('override')}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="truncate">{t.choices.typeResolution.profileOverride}</span>
              <span
                className="text-[10px] px-1.5 py-0.2 rounded font-medium shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
              >
                {overrideCount}
              </span>
            </span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => onOpenPicker('cycling')}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="truncate">{t.choices.typeResolution.cycling}</span>
              <span
                className="text-[10px] px-1.5 py-0.2 rounded font-medium shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
              >
                {cyclingCount}
              </span>
            </span>
          </Button>
        </div>
      )}
    </div>
  )
}