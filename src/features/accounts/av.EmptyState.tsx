import React from 'react'
import { UserX } from 'lucide-react'
import { DiscordIcon } from '../../components/DiscordIcon'
import { useTranslation } from '../../i18n/useTranslation'

interface EmptyStateProps {
  onLogin: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onLogin }) => {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4 my-auto">
      <div
        className="w-16 h-16 rounded-3xl flex items-center justify-center shadow-inner"
        style={{
          backgroundColor: 'var(--color-bg-elevated)',
          color: 'var(--color-text-muted)',
          border: '1px solid var(--color-border)',
        }}
      >
        <UserX className="w-8 h-8 opacity-70" />
      </div>

      <div className="space-y-1">
        <h3 className="text-base font-semibold">{t.pages.accounts.body.noAccount.title}</h3>
        <p className="text-xs max-w-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.pages.accounts.body.noAccount.desc}
        </p>
      </div>

      <button
        type="button"
        onClick={onLogin}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-medium text-sm transition-all shadow-md active:scale-95 cursor-pointer"
        style={{ backgroundColor: 'var(--color-accent)' }}
      >
        <DiscordIcon className="w-4 h-4 fill-white" />
        <span>{t.pages.accounts.body.noAccount.login}</span>
      </button>
    </div>
  )
}