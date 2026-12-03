import React from 'react'
import { HelpCircle } from 'lucide-react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { OutsideAppBehavior } from '../../types'
import { FallbackFields, type FallbackFieldValues } from './apc.FallbackFields'

interface OutsidePoliciesCardProps {
  policy: OutsideAppBehavior
  fallbackValues: FallbackFieldValues
  apiKey: string
  onPolicyChange: (value: OutsideAppBehavior) => void
  onFallbackChange: (patch: Partial<FallbackFieldValues>) => void
  onHelp: () => void
}

export const OutsidePoliciesCard: React.FC<OutsidePoliciesCardProps> = ({
  policy,
  fallbackValues,
  apiKey,
  onPolicyChange,
  onFallbackChange,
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
          <span className="text-xs font-bold block">{t.subPages.application.presenceConfig.outsidePolicies.title}</span>
          <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.application.presenceConfig.outsidePolicies.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={onHelp}
          className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          title={t.subPages.application.presenceConfig.outsidePolicies.help}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      <Select
        value={policy}
        onChange={e => onPolicyChange(e.target.value as OutsideAppBehavior)}
        fullWidth={true}
      >
        <option value="freeze">{t.choices.outsidePolicies.freeze}</option>
        <option value="custom">{t.choices.outsidePolicies.customFallback}</option>
        <option value="drop">{t.choices.outsidePolicies.drop}</option>
      </Select>

      {policy === 'custom' && (
        <FallbackFields values={fallbackValues} apiKey={apiKey} onChange={onFallbackChange} />
      )}
    </div>
  )
}