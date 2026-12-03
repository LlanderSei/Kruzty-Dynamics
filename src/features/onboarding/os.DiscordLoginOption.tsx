import React from 'react'
import { DiscordIcon } from '../../components/DiscordIcon'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'
import type { DiscordAccount } from '../../types'

interface DiscordLoginOptionProps {
  accounts: DiscordAccount[]
  activeAccount: DiscordAccount | null
  onOpen: () => void
}

export const DiscordLoginOption: React.FC<DiscordLoginOptionProps> = ({
  accounts,
  activeAccount,
  onOpen,
}) => {
  const { t } = useTranslation()
  const hasAccounts = accounts.length > 0
  const accountSubtext = hasAccounts
    ? `${accounts.length} ${t.onboarding.surface.userSection.discordLogin.accountsConnected}`
    : t.onboarding.surface.userSection.discordLogin.desc

  return (
    <div
      onClick={onOpen}
      className="w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-[0.99]"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className="p-2 rounded-lg shrink-0 mt-0.5"
          style={{
            backgroundColor: hasAccounts ? 'var(--color-accent-subtle)' : 'var(--color-bg-elevated)',
            color: hasAccounts ? 'var(--color-accent)' : 'var(--color-text-muted)',
          }}
        >
          <DiscordIcon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{t.onboarding.surface.userSection.discordLogin.title}</span>
            {hasAccounts && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </div>
          <p
            className="text-xs mt-0.5 leading-snug"
            style={{
              color: hasAccounts ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontWeight: hasAccounts ? 500 : 400,
            }}
          >
            {accountSubtext}
          </p>
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        {activeAccount?.avatarUrl ? (
          <img
            src={activeAccount.avatarUrl}
            alt={activeAccount.username}
            className="w-7 h-7 rounded-full border"
            style={{ borderColor: 'var(--color-accent)' }}
          />
        ) : (
          <Button
            size="sm"
            variant={hasAccounts ? 'outline' : 'primary'}
            onClick={e => {
              e.stopPropagation()
              onOpen()
            }}
          >
            {hasAccounts ? 'Manage' : 'Login'}
          </Button>
        )}
      </div>
    </div>
  )
}