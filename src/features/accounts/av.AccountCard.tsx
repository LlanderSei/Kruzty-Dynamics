import React from 'react'
import { LogOut, Trash2 } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import type { DiscordAccount } from '../../types'

interface AccountCardProps {
  account: DiscordAccount
  onUnuse: (id: string) => void
  onDelete: (account: DiscordAccount) => void
}

export const AccountCard: React.FC<AccountCardProps> = ({ account, onUnuse, onDelete }) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-4 rounded-2xl border transition-all shadow-sm"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-accent-border)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Left: Circle Avatar */}
        <div className="relative shrink-0">
          <img
            src={account.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=avatar'}
            alt={account.username}
            className="w-12 h-12 rounded-full object-cover border-2"
            style={{ borderColor: 'var(--color-accent)' }}
          />
          <span
            className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 bg-emerald-500"
            style={{ borderColor: 'var(--color-bg-surface)' }}
          />
        </div>

        {/* Middle: Name & Username */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold tracking-tight truncate leading-tight">
            {account.displayName || account.username}
          </h4>
          <p
            className="text-xs truncate font-mono mt-0.5"
            style={{ color: 'var(--color-text-muted)' }}
          >
            @{account.username}
          </p>
        </div>

        {/* Rightmost: Actions (Unuse / Drop, Logout) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onUnuse(account.id)}
            title={t.pages.accounts.body.hasAccount.buttons.unuse}
            aria-label={t.pages.accounts.body.hasAccount.buttons.unuse}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer hover:border-amber-500/50 hover:text-amber-500 active:scale-95"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-base)',
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.pages.accounts.body.hasAccount.buttons.unuse}</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(account)}
            title={t.buttons.remove}
            aria-label={t.buttons.remove}
            className="p-1.5 rounded-xl border transition-all cursor-pointer hover:border-red-500/50 hover:text-red-500 active:scale-95"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}