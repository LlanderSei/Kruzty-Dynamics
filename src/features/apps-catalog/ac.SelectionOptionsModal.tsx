import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Switch } from '../../components/Switch'
import { useTranslation } from '../../i18n/useTranslation'

interface SelectionOptionsModalProps {
  open: boolean
  affectedByFilters: boolean
  onAffectedByFiltersChange: (value: boolean) => void
  onSelectAll: () => void
  onDeselectAll: () => void
  onInvert: () => void
  onClose: () => void
}

export const SelectionOptionsModal: React.FC<SelectionOptionsModalProps> = ({
  open,
  affectedByFilters,
  onAffectedByFiltersChange,
  onSelectAll,
  onDeselectAll,
  onInvert,
  onClose,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.subPages.application.catalogue.selectionOptions.title}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose}>
            {t.buttons.close}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" variant="outline" onClick={onSelectAll}>
            {t.subPages.application.catalogue.selectionOptions.selectAll}
          </Button>
          <Button size="sm" variant="outline" onClick={onDeselectAll}>
            {t.subPages.application.catalogue.selectionOptions.deselectAll}
          </Button>
          <Button size="sm" variant="outline" onClick={onInvert}>
            {t.subPages.application.catalogue.selectionOptions.selectInverted}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold">{t.subPages.application.catalogue.selectionOptions.affectedByFilters}</span>
          <Switch
            checked={affectedByFilters}
            onChange={onAffectedByFiltersChange}
            aria-label={t.subPages.application.catalogue.selectionOptions.affectedByFilters}
          />
        </div>
      </div>
    </Modal>
  )
}