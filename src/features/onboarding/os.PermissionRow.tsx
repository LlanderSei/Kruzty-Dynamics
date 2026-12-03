import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface PermissionRowProps {
  icon: React.ReactNode
  title: string
  desc: string
  granted: boolean
  onGrant: () => void
  crucial?: boolean
  accentIcon?: boolean
  highlightBorder?: boolean
}

export const PermissionRow: React.FC<PermissionRowProps> = ({
  icon,
  title,
  desc,
  granted,
  onGrant,
  crucial = false,
  accentIcon = false,
  highlightBorder = false,
}) => {
  const { t } = useTranslation()

  return (
    <div
      onClick={() => !granted && onGrant()}
      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${granted ? '' : 'cursor-pointer hover:border-[var(--color-accent)] active:scale-[0.99]'}`}
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: granted
          ? 'var(--color-border)'
          : highlightBorder
            ? 'var(--color-accent-border)'
            : 'var(--color-border)',
      }}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className="p-2 rounded-lg shrink-0 mt-0.5"
          style={{
            backgroundColor: granted
              ? 'rgba(34, 197, 94, 0.12)'
              : accentIcon
                ? 'var(--color-accent-subtle)'
                : 'var(--color-bg-elevated)',
            color: granted ? '#22c55e' : accentIcon ? 'var(--color-accent)' : 'var(--color-text-muted)',
          }}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-semibold">{title}</span>
            {crucial && !granted && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                style={{
                  backgroundColor: 'var(--color-accent-subtle)',
                  color: 'var(--color-accent)',
                }}
              >
                {t.tags.notificationCrucial}
              </span>
            )}
          </div>
          <p
            className="text-xs mt-0.5 leading-snug"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {desc}
          </p>
        </div>
      </div>
      <div className="shrink-0">
        {granted ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t.tags.granted}
          </span>
        ) : (
          <Button
            size="sm"
            variant="primary"
            onClick={e => {
              e.stopPropagation()
              onGrant()
            }}
          >
            {t.buttons.grant}
          </Button>
        )}
      </div>
    </div>
  )
}