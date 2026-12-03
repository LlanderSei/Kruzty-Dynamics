import React from 'react'
import { ShieldCheck, LogOut, Loader2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { DiscordIcon } from '../../components/DiscordIcon'
import { useTranslation } from '../../i18n/useTranslation'
import { openExternalUrl } from '../../utils/externalLinks'
import type { DiscordAccount } from '../../types'

interface DiscordLoginModalProps {
  open: boolean
  onClose: () => void
  accounts: DiscordAccount[]
  onRemoveAccount: (id: string) => void
  onOpenPortal: () => void
  isValidatingToken: boolean
  loginError: string
}

export const DiscordLoginModal: React.FC<DiscordLoginModalProps> = ({
  open,
  onClose,
  accounts,
  onRemoveAccount,
  onOpenPortal,
  isValidatingToken,
  loginError,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.accounts.title}
      subtitle={t.modals.discordLogin.content.subtitle}
    >
      <div className="space-y-4">
        {/* Quick In-App Login Portal Button */}
        <div
          className="p-3.5 rounded-2xl border space-y-2.5"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold block">{t.modals.discordLogin.content.title}</span>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                {t.modals.discordLogin.content.subtitle}
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={<DiscordIcon className="w-3.5 h-3.5" />}
              onClick={onOpenPortal}
            >
              {t.buttons.openPortal}
            </Button>
          </div>
          <div className="flex items-start gap-2 rounded-xl border p-2.5 text-[11px]" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <p>
              {t.modals.discordLogin.content.privacyText}{' '}
              <a
                href="https://github.com/LlanderSei/Kruzty-Dynamics/blob/master/PRIVACY.md"
                onClick={event => {
                  event.preventDefault()
                  openExternalUrl(event.currentTarget.href)
                }}
                className="text-[var(--color-accent)] underline"
              >
                {t.modals.discordLogin.content.privacyPolicy}
              </a>.
              {' '}{t.modals.discordLogin.content.revokeText}
            </p>
          </div>
        </div>

        {/* Existing Accounts List */}
        {accounts.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              {t.pages.accounts.body.hasAccount.currentAccount} ({accounts.length})
            </span>
            <div className="space-y-1.5">
              {accounts.map(acc => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border text-xs"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: acc.isActive ? 'var(--color-accent)' : 'var(--color-border)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={acc.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
                      alt={acc.username}
                      className="w-7 h-7 rounded-full border shrink-0"
                      style={{ borderColor: 'var(--color-border)' }}
                    />
                    <div className="truncate">
                      <div className="font-semibold truncate">{acc.displayName || acc.username}</div>
                      <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                        {acc.isActive ? t.modals.discordLogin.onboarding.activeIdentity : t.modals.discordLogin.onboarding.stored}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveAccount(acc.id)}
                    className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors"
                    title={t.buttons.remove}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {isValidatingToken && (
          <p className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Verifying your Discord account…
          </p>
        )}
        {loginError && <p className="text-xs text-red-400">{loginError}</p>}
      </div>
    </Modal>
  )
}