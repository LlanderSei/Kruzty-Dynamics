import React from 'react'
import { ArrowLeft, CheckSquare, ListChecks } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface CatalogueHeaderProps {
  isBatchMode: boolean
  hasStagedChanges: boolean
  subtitle: string
  onBack: () => void
  onOpenBatch: () => void
  onOpenStaged: () => void
}

export const CatalogueHeader: React.FC<CatalogueHeaderProps> = ({
  isBatchMode,
  hasStagedChanges,
  subtitle,
  onBack,
  onOpenBatch,
  onOpenStaged,
}) => {
  const { t } = useTranslation()

  const iconButtonStyle = {
    backgroundColor: 'var(--color-bg-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-muted)',
  } as const

  return (
    <header
      className="shrink-0 px-4 pb-3 border-b z-20 backdrop-blur-md flex items-center justify-between"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
        paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
      }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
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
          <h1 className="text-sm font-bold truncate">{t.subPages.application.catalogue.title}</h1>
          <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            {subtitle}
          </p>
        </div>
      </div>

      {/* Batch Operation Icon (Hidden during batch mode) */}
      {!isBatchMode && (
        <button
          type="button"
          onClick={onOpenBatch}
          className="p-2 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95 shrink-0"
          style={iconButtonStyle}
          title={t.buttons.batch}
          aria-label={t.buttons.batch}
        >
          <CheckSquare className="w-4 h-4" />
        </button>
      )}

      {/* Staged Changes Icon (Batch mode only, opens the staged changes modal) */}
      {isBatchMode && (
        <button
          type="button"
          onClick={onOpenStaged}
          className="p-2 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95 shrink-0"
          style={{
            backgroundColor: hasStagedChanges ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
            borderColor: hasStagedChanges ? 'var(--color-accent)' : 'var(--color-border)',
            color: hasStagedChanges ? 'var(--color-accent)' : 'var(--color-text-muted)',
          }}
          title={t.subPages.application.catalogue.stagedChanges.title}
          aria-label={t.subPages.application.catalogue.stagedChanges.title}
        >
          <ListChecks className="w-4 h-4" />
        </button>
      )}
    </header>
  )
}