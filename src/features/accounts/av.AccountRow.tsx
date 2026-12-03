import React from 'react'
import { Plus, Check, Trash2 } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import type { DiscordAccount } from '../../types'

interface AccountRowProps {
  account: DiscordAccount
  inPresenceList: boolean
  onTogglePresence: (id: string) => void
  onDelete: (account: DiscordAccount) => void
}

export const AccountRow: React.FC<AccountRowProps> = ({
  account,
  inPresenceList,
  onTogglePresence,
  onDelete,
}) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Circle Avatar */}
      <div className="relative shrink-0">
        <img
          src={account.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=avatar'}
          alt={account.username}
          className="w-10 h-10 rounded-full object-cover border"
          style={{ borderColor: 'var(--color-border)' }}
        />
      </div>

      {/* Name & Username */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold tracking-tight truncate leading-tight">
          {account.displayName || account.username}
        </h4>
        <p
          className="text-xs truncate font-mono mt-0.5"
          style={{ color: 'var(--color-text-muted)' }}
        >
          @{account.username}
        </p>
      </div>

      {/* Actions: Add to presence list / Remove, Logout */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePresence(account.id)}
          title={inPresenceList
            ? t.pages.accounts.body.hasAccount.buttons.added
            : t.pages.accounts.body.hasAccount.buttons.add}
          aria-label={inPresenceList
            ? t.pages.accounts.body.hasAccount.buttons.added
            : t.pages.accounts.body.hasAccount.buttons.add}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer active:scale-95"
          style={{
            backgroundColor: inPresenceList
              ? 'var(--color-accent-subtle)'
              : 'var(--color-bg-elevated)',
            borderColor: inPresenceList
              ? 'var(--color-accent)'
              : 'var(--color-border)',
            color: inPresenceList
              ? 'var(--color-accent)'
              : 'var(--color-text-base)',
          }}
        >
          {inPresenceList
            ? <Check className="w-3.5 h-3.5" />
            : <Plus className="w-3.5 h-3.5" />}
          <span>{inPresenceList
            ? t.pages.accounts.body.hasAccount.buttons.added
            : t.pages.accounts.body.hasAccount.buttons.add}</span>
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
  )
}