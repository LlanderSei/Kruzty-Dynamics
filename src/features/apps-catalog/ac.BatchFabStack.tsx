import React from 'react'
import { Sliders, MousePointerClick, X, CheckCheck } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface BatchFabStackProps {
  selectedCount: number
  hasStagedChanges: boolean
  onBulkConfigure: () => void
  onSelectionOptions: () => void
  onExit: () => void
  onApply: () => void
}

export const BatchFabStack: React.FC<BatchFabStackProps> = ({
  selectedCount,
  hasStagedChanges,
  onBulkConfigure,
  onSelectionOptions,
  onExit,
  onApply,
}) => {
  const { t } = useTranslation()

  const surfaceButtonStyle = {
    backgroundColor: 'var(--color-bg-surface)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-base)',
  } as const

  return (
    <div className="fixed bottom-6 right-5 z-40 flex flex-col items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
      {/* 1. Cog FAB (Bulk configure modal) */}
      <button
        type="button"
        disabled={selectedCount === 0}
        onClick={onBulkConfigure}
        className="w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        style={{
          backgroundColor: 'var(--color-accent)',
          color: '#ffffff',
        }}
        title={t.subPages.application.catalogue.modal.bulkConfigure.title}
        aria-label={t.subPages.application.catalogue.modal.bulkConfigure.title}
      >
        <Sliders className="w-5 h-5" />
      </button>

      {/* 2. Selection Options FAB */}
      <button
        type="button"
        onClick={onSelectionOptions}
        className="w-11 h-11 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 border"
        style={surfaceButtonStyle}
        title={t.subPages.application.catalogue.selectionOptions.title}
        aria-label={t.subPages.application.catalogue.selectionOptions.title}
      >
        <MousePointerClick className="w-5 h-5" />
      </button>

      {/* 3. X FAB (Cancel batch mode) */}
      <button
        type="button"
        onClick={onExit}
        className="w-11 h-11 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 border"
        style={surfaceButtonStyle}
        title={t.buttons.cancel}
        aria-label={t.buttons.cancel}
      >
        <X className="w-5 h-5" />
      </button>

      {/* 4. Double Check FAB (Apply staged changes) */}
      <button
        type="button"
        disabled={!hasStagedChanges}
        onClick={onApply}
        className="w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        style={{
          backgroundColor: '#22c55e',
          color: '#ffffff',
        }}
        title={t.buttons.apply}
        aria-label={t.buttons.apply}
      >
        <CheckCheck className="w-5 h-5" />
      </button>
    </div>
  )
}