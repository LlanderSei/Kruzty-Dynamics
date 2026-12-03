import React, { useRef } from 'react'
import { Modal } from '../../components/Modal'
import { useTranslation } from '../../i18n/useTranslation'
import { PRESET_ACCENT_COLORS, DEFAULT_ACCENT_COLOR } from '../settings/ThemeContext'

interface ThemeModalProps {
  open: boolean
  onClose: () => void
  mode: string
  customAccentColor: string
  onModeChange: (mode: 'light' | 'dark' | 'amoled') => void
  onAccentChange: (color: string) => void
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  open,
  onClose,
  mode,
  customAccentColor,
  onModeChange,
  onAccentChange,
}) => {
  const { t } = useTranslation()
  const colorInputRef = useRef<HTMLInputElement>(null)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.themes.title}
      subtitle={t.pages.settings.appPreferences.themes.desc}
    >
      <div className="space-y-5">
        {/* Mode Selector */}
        <div>
          <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-muted)' }}>
            {t.modals.settings.themes.themeMode}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'dark', label: t.choices.theme.dark },
                { id: 'light', label: t.choices.theme.light },
                { id: 'amoled', label: t.choices.theme.amoled },
              ] as const
            ).map(item => {
              const isSelected = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onModeChange(item.id)}
                  className="p-3 rounded-xl border text-center transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
                    borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-border)',
                    color: isSelected ? 'var(--color-accent)' : 'var(--color-text-base)',
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  <span className="text-xs">{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Primary Accent Color */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              {t.modals.settings.themes.accentColor}
            </label>
            <button
              type="button"
              onClick={() => onAccentChange(DEFAULT_ACCENT_COLOR)}
              className="text-[11px] hover:underline"
              style={{ color: 'var(--color-accent)' }}
            >
              {t.modals.settings.themes.resetAccent}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PRESET_ACCENT_COLORS.map(preset => {
              const isSelected = customAccentColor.toLowerCase() === preset.value.toLowerCase()
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onAccentChange(preset.value)}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
                    borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-border)',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-white/20 shadow-xs"
                    style={{ backgroundColor: preset.value }}
                  />
                  <span
                    className="text-[10px] truncate max-w-full text-center"
                    style={{
                      color: isSelected ? 'var(--color-accent)' : 'var(--color-text-muted)',
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {preset.name}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Custom Hex Color Picker - Entire area is clickable */}
          <div
            onClick={() => colorInputRef.current?.click()}
            className="flex items-center gap-2.5 mt-3 p-2.5 rounded-xl border cursor-pointer hover:border-[var(--color-accent)] transition-all select-none"
            style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          >
            <input
              ref={colorInputRef}
              type="color"
              value={customAccentColor}
              onChange={e => onAccentChange(e.target.value)}
              className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0 shrink-0"
            />
            <span className="text-xs font-mono font-medium flex-1">{customAccentColor.toUpperCase()}</span>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>{t.modals.settings.themes.tapCustomize}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}