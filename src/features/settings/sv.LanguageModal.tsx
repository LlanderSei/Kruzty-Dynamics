import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'

const LANGUAGE_OPTIONS = [
  { value: 'System Default', label: 'System Default (Recommended)' },
  { value: 'English (US)', label: 'English (US)' },
  { value: 'English (Shakespearean)', label: 'English (Shakespearean)' },
  { value: 'Alien (Zorblaxian)', label: 'Alien (Zorblaxian)' },
  { value: 'Pirate', label: 'Pirate' },
  { value: 'Alien (Unknown)', label: 'Alien (Unknown)' },
  { value: 'UwU', label: 'UwU' },
  { value: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' },
  { value: '\u1019\u103c\u1014\u103a\u1019\u102c\u1018\u102c\u101e\u102c', label: '\u1019\u103c\u1014\u103a\u1019\u102c\u1018\u102c\u101e\u102c' },
  { value: 'Hrvatski', label: 'Hrvatski' },
  { value: '\u05e2\u05d1\u05e8\u05d9\u05ea', label: '\u05e2\u05d1\u05e8\u05d9\u05ea' },
  { value: '\u0939\u093f\u0928\u094d\u0926\u0940', label: '\u0939\u093f\u0928\u094d\u0926\u0940' },
  { value: 'Italiano', label: 'Italiano' },
  { value: '\u0641\u0627\u0631\u0633\u06cc', label: '\u0641\u0627\u0631\u0633\u06cc' },
  { value: 'Polski', label: 'Polski' },
  { value: 'Portugu\u00eas Brasileiro', label: 'Portugu\u00eas Brasileiro' },
  { value: '\u7e41\u9ad4\u4e2d\u6587', label: '\u7e41\u9ad4\u4e2d\u6587' },
  { value: 'Ti\u1ebfng Vi\u1ec7t', label: 'Ti\u1ebfng Vi\u1ec7t' },
  { value: '\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22', label: '\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22' },
  { value: 'Filipino / Tagalog', label: 'Filipino / Tagalog' },
  { value: 'Espa\u00f1ol', label: 'Espa\u00f1ol' },
  { value: '\u65e5\u672c\u8a9e (Japanese)', label: '\u65e5\u672c\u8a9e (Japanese)' },
  { value: 'Deutsch', label: 'Deutsch' },
  { value: 'Fran\u00e7ais', label: 'Fran\u00e7ais' },
  { value: 'Chinese (\u7b80\u4f53\u4e2d\u6587)', label: 'Chinese (\u7b80\u4f53\u4e2d\u6587)' },
  { value: 'Bahasa Indonesia', label: 'Bahasa Indonesia' },
  { value: '\ud55c\uad6d\uc5b4', label: '\ud55c\uad6d\uc5b4' },
  { value: 'Nederlands', label: 'Nederlands' },
  { value: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', label: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439' },
  { value: 'T\u00fcrk\u00e7e', label: 'T\u00fcrk\u00e7e' },
  { value: 'Hmph!!... Baka...', label: 'Hmph!!... Baka...' },
]

interface LanguageModalProps {
  open: boolean
  currentLanguage: string
  onClose: () => void
  onSelect: (language: string) => void
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  open,
  currentLanguage,
  onClose,
  onSelect,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.modals.settings.language.title}
    >
      <div className="space-y-4">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.modals.settings.language.desc}
        </p>

        <div className="space-y-1">
          <label className="text-xs font-semibold">{t.modals.settings.language.availableLanguages}</label>
          <Select
            value={currentLanguage}
            onChange={e => onSelect(e.target.value)}
            options={LANGUAGE_OPTIONS}
          />
        </div>

        <div className="pt-2">
          <Button variant="ghost" className="w-full" onClick={onClose}>
            {t.buttons.close}
          </Button>
        </div>
      </div>
    </Modal>
  )
}