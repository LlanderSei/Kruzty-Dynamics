import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { useTranslation } from '../../i18n/useTranslation'

interface LanguageModalProps {
  open: boolean
  onClose: () => void
  currentLanguage: string
  onSelect: (language: string) => void
}

const LANGUAGES = [
  { id: 'default', label: 'System Default' },
  { id: 'en_US', label: 'English (US)' },
  { id: 'en_Shakespearean', label: 'English (Shakespearean)' },
  { id: 'xx_Alien_Zorblaxian', label: 'Alien (Zorblaxian)' },
  { id: 'xx_Pirate', label: 'Pirate' },
  { id: 'xx_Alien_Unknown', label: 'Alien (Unknown)' },
  { id: 'xx_UwU', label: 'UwU' },
  { id: 'ar_SA', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' },
  { id: 'my_MM', label: '\u1019\u103c\u1014\u103a\u1019\u102c\u1018\u102c\u101e\u102c' },
  { id: 'hr_HR', label: 'Hrvatski' },
  { id: 'he_IL', label: '\u05e2\u05d1\u05e8\u05d9\u05ea' },
  { id: 'hi_IN', label: '\u0939\u093f\u0928\u094d\u0926\u0940' },
  { id: 'it_IT', label: 'Italiano' },
  { id: 'fa_IR', label: '\u0641\u0627\u0631\u0633\u06cc' },
  { id: 'pl_PL', label: 'Polski' },
  { id: 'pt_BR', label: 'Portugu\u00eas Brasileiro' },
  { id: 'zh_TW', label: '\u7e41\u9ad4\u4e2d\u6587' },
  { id: 'vi_VN', label: 'Ti\u1ebfng Vi\u1ec7t' },
  { id: 'th_TH', label: '\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22' },
  { id: 'fil_PH', label: 'Filipino / Tagalog' },
  { id: 'es_ES', label: 'Espa\u00f1ol' },
  { id: 'ja_JP', label: '\u65e5\u672c\u8a9e (Japanese)' },
  { id: 'de_DE', label: 'Deutsch' },
  { id: 'fr_FR', label: 'Fran\u00e7ais' },
  { id: 'zh_CN', label: 'Chinese (\u7b80\u4f53\u4e2d\u6587)' },
  { id: 'id_ID', label: 'Bahasa Indonesia' },
  { id: 'ko_KR', label: '\ud55c\uad6d\uc5b4' },
  { id: 'nl_NL', label: 'Nederlands' },
  { id: 'ru_RU', label: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439' },
  { id: 'tr_TR', label: 'T\u00fcrk\u00e7e' },
  { id: 'en_HmphBaka', label: 'Hmph!!... Baka...' },
]

export const LanguageModal: React.FC<LanguageModalProps> = ({
  open,
  onClose,
  currentLanguage,
  onSelect,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.modals.settings.language.title}
      subtitle={t.modals.settings.language.desc}
    >
      <div className="space-y-1.5">
        {LANGUAGES.map(lang => {
          const isSelected = currentLanguage === lang.label
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelect(lang.label)}
              className="w-full text-left p-3 rounded-xl border flex items-center justify-between text-xs transition-all cursor-pointer"
              style={{
                backgroundColor: isSelected ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
                borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-border)',
                color: isSelected ? 'var(--color-accent)' : 'var(--color-text-base)',
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              <span>{lang.label}</span>
              {isSelected && <CheckCircle2 className="w-4 h-4" />}
            </button>
          )
        })}
      </div>
    </Modal>
  )
}