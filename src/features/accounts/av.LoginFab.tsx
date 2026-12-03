import React from 'react'
import { Plus } from 'lucide-react'
import { DiscordIcon } from '../../components/DiscordIcon'
import { useTranslation } from '../../i18n/useTranslation'

interface LoginFabProps {
  onOpen: () => void
}

export const LoginFab: React.FC<LoginFabProps> = ({ onOpen }) => {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      onClick={onOpen}
      className="fixed right-5 z-30 p-3.5 rounded-full text-white shadow-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
      style={{
        backgroundColor: 'var(--color-accent)',
        bottom: 'calc(var(--kd-footer-height, 5rem) + 1rem)',
      }}
      title={t.pages.accounts.body.hasAccount.buttons.addAccount}
      aria-label={t.pages.accounts.body.hasAccount.buttons.addAccount}
    >
      <div className="relative">
        <DiscordIcon className="w-5 h-5 fill-white" />
        <Plus className="w-3.5 h-3.5 absolute -top-1.5 -right-2 text-white stroke-[3]" />
      </div>
    </button>
  )
}