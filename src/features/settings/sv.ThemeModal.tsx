import React, { useRef } from 'react'
import { Check } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTheme, PRESET_ACCENT_COLORS, DEFAULT_ACCENT_COLOR } from './ThemeContext'
import { useTranslation } from '../../i18n/useTranslation'

interface ThemeModalProps {
  open: boolean
  onClose: () => void
}

export const ThemeModal: React.FC<ThemeModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation()
  const { theme, setMode, setAccentColor } = useTheme()
  const colorInputRef = useRef<HTMLInputElement>(null)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.themes.title}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold" style={{ color: 'var(--color-text-base)' }}>
            {t.modals.settings.themes.themeMode}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'dark', 'amoled'] as const).map(mode => (
              <button
                key={mode}
                type="button"
                onClick={() => setMode(mode)}
                className="py-2.5 px-3 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor:
                    theme.mode === mode
                      ? 'var(--color-accent-subtle)'
                      : 'var(--color-bg-elevated)',
                  borderColor:
                    theme.mode === mode ? 'var(--color-accent)' : 'var(--color-border)',
                  color:
                    theme.mode === mode ? 'var(--color-accent)' : 'var(--color-text-base)',
                }}
              >
                {theme.mode === mode && <Check className="w-3.5 h-3.5" />}
                <span>{t.choices.theme[mode]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-base)' }}>
              {t.modals.settings.themes.accentColor}
            </label>
            <button
              type="button"
              onClick={() => setAccentColor(DEFAULT_ACCENT_COLOR)}
              className="text-[11px] cursor-pointer hover:underline"
              style={{ color: 'var(--color-accent)' }}
            >
              {t.modals.settings.themes.resetAccent}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2 pt-1">
            {PRESET_ACCENT_COLORS.map(preset => {
              const isSelected =
                theme.customAccentColor.toLowerCase() === preset.value.toLowerCase()
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setAccentColor(preset.value)}
                  className="p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--color-accent-subtle)'
                      : 'var(--color-bg-elevated)',
                    borderColor: isSelected
                      ? 'var(--color-accent)'
                      : 'var(--color-border)',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-black/20"
                    style={{ backgroundColor: preset.value }}
                  />
                  <span className="text-[10px] truncate max-w-full font-medium">
                    {preset.name.split(' ')[0]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Custom Hex Color Picker - Entire area is clickable */}
          <div
            onClick={() => colorInputRef.current?.click()}
            className="flex items-center gap-2.5 mt-2.5 p-2.5 rounded-xl border cursor-pointer hover:border-[var(--color-accent)] transition-all select-none"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            <input
              ref={colorInputRef}
              type="color"
              value={theme.customAccentColor}
              onChange={e => setAccentColor(e.target.value)}
              className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0 shrink-0"
            />
            <span className="text-xs font-mono font-medium flex-1">
              {theme.customAccentColor.toUpperCase()}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {t.modals.settings.themes.tapCustomize}
            </span>
          </div>
        </div>

        <div className="pt-2">
          <Button variant="primary" className="w-full" onClick={onClose}>
            {t.buttons.done}
          </Button>
        </div>
      </div>
    </Modal>
  )
}