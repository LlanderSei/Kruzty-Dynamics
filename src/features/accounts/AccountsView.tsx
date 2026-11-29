import React, { useState, useEffect } from 'react'
import {
  UserCheck,
  UserX,
  LogOut,
  Trash2,
  Plus,
  Check,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import type { DiscordAccount } from '../../types'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { fetchDiscordUserProfile, buildDiscordOAuthUrl, addLog } from './discordAuth'
import { DiscordIcon } from '../../components/DiscordIcon'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'

interface AccountsViewProps {
  accounts: DiscordAccount[]
  activeAccount: DiscordAccount | null
  presenceAccountIds: string[]
  onAddAccount: (account: DiscordAccount) => void
  onRemoveAccount: (id: string) => void
  onAddToPresenceList: (id: string) => void
  onRemoveFromPresenceList: (id: string) => void
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  activeAccount,
  presenceAccountIds,
  onAddAccount,
  onRemoveAccount,
  onAddToPresenceList,
  onRemoveFromPresenceList,
}) => {
  const { t } = useTranslation()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [accountToDelete, setAccountToDelete] = useState<DiscordAccount | null>(null)
  const [isValidatingToken, setIsValidatingToken] = useState(false)

  // Listen for Discord token captured from native In-App Login Portal
  useEffect(() => {
    const handleSocialAccountLinked = (event: Event) => {
      const account = (event as CustomEvent<DiscordAccount>).detail
      if (!account?.id) return
      if (accounts.some(existing => existing.id === account.id)) {
        window.dispatchEvent(new CustomEvent('app-toast', {
          detail: { message: t.toast.duplicateAccount },
        }))
        setIsLoginModalOpen(false)
        setLoginError('')
        return
      }
      onAddAccount({ ...account, socialSdkLinked: true, isActive: accounts.length === 0 })
      const nextPresenceIds = accounts.length === 0
        ? [account.id]
        : (presenceAccountIds.includes(account.id) ? presenceAccountIds : [...presenceAccountIds, account.id])
      window.dispatchEvent(new CustomEvent('app-toast', {
        detail: { message: `Discord account linked: ${account.displayName || account.username}.` },
      }))
      addLog('info', `Presence account added: ${account.displayName || account.username} (${account.id})`)
      window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
        detail: { activeAccountIds: nextPresenceIds },
      }))
      setIsLoginModalOpen(false)
      setLoginError('')
    }
    const handleSocialLoginError = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string }>).detail?.message
      setLoginError(message || 'Discord account linking failed.')
    }
    window.addEventListener('discordSocialAccountLinked', handleSocialAccountLinked)
    window.addEventListener('discordSocialLoginError', handleSocialLoginError)
    const handleCaptured = async (e: Event) => {
      const token = (e as CustomEvent<{ token?: string }>).detail?.token
      if (token) {
        addLog('info', `AccountsView: token captured from native portal (len=${token.length})`)
        setIsValidatingToken(true)
        setLoginError('')
        const result = await fetchDiscordUserProfile(token)
        setIsValidatingToken(false)

        if (result.success && result.account) {
          addLog('info', `AccountsView: native portal login SUCCESS id=${result.account.id} username=${result.account.username}`)
          onAddAccount(result.account)
          setIsLoginModalOpen(false)
        } else {
          addLog('error', `AccountsView: native portal login FAILED ${result.error}`)
          const fallbackAccount: DiscordAccount = {
            id: String(Date.now()),
            username: 'DiscordUser',
            displayName: 'Discord User',
            token: token.trim(),
            isActive: accounts.length === 0,
            avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=discord',
          }
          onAddAccount(fallbackAccount)
          setIsLoginModalOpen(false)
        }
      }
    }

    window.addEventListener('discordTokenCaptured', handleCaptured)
    return () => {
      window.removeEventListener('discordSocialAccountLinked', handleSocialAccountLinked)
      window.removeEventListener('discordSocialLoginError', handleSocialLoginError)
      window.removeEventListener('discordTokenCaptured', handleCaptured)
    }
  }, [accounts, onAddAccount, t.toast.duplicateAccount, activeAccount?.id, presenceAccountIds])

  const inactiveAccounts = accounts.filter(a => a.id !== activeAccount?.id)

  const handleOpenLoginPortal = () => {
    // Android native bridge: opens in-app WebView OAuth2 portal
    if (window.AndroidNativeBridge?.openDiscordLoginPortal) {
      window.AndroidNativeBridge.openDiscordLoginPortal()
      return
    }

    // Web / dev mode: OAuth2 Implicit Flow via popup
    const clientId = '1572590527562391713'
    const redirectUri = 'https://discord.com'
    const oauthUrl = buildDiscordOAuthUrl({ clientId, redirectUri })

    const popup = window.open(
      oauthUrl,
      'discord-auth',
      'width=500,height=600,left=100,top=100'
    )

    if (!popup) {
      alert(
        'Popup was blocked by your browser. Please allow popups for this site, ' +
        'then try opening the Discord login portal again.'
      )
      return
    }

    // Detect when the popup navigates (Discord redirects to discord.com#access_token=...)
    const pollPopup = setInterval(() => {
      try {
        if (popup.closed) {
          clearInterval(pollPopup)
          setLoginError('Discord login window closed before sign-in completed. Try the portal again.')
        }
      } catch {
        // Cross-origin access blocked — Discord handled the redirect
        clearInterval(pollPopup)
        setLoginError('Discord login window closed before sign-in completed. Try the portal again.')
      }
    }, 1000)
  }

  const confirmDelete = () => {
    if (accountToDelete) {
      window.AndroidNativeBridge?.removeDiscordSocialAccount?.(accountToDelete.id)
      onRemoveAccount(accountToDelete.id)
      setAccountToDelete(null)
    }
  }

  return (
    <div className="flex-1 flex flex-col relative w-full h-full pb-20">
      {/* State 1: No accounts logged in at all */}
      {accounts.length === 0 && (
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
            onClick={() => setIsLoginModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-medium text-sm transition-all shadow-md active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            <DiscordIcon className="w-4 h-4 fill-white" />
            <span>{t.pages.accounts.body.noAccount.login}</span>
          </button>
        </div>
      )}

      {/* State 2: At least 1 account exists */}
      {accounts.length > 0 && (
        <div className="space-y-6">
          {/* Top Section: Currently Logged In / Used Account */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {t.pages.accounts.body.hasAccount.currentAccount}
              </span>
              {activeAccount && (
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t.pages.accounts.body.hasAccount.activePresence}
                </span>
              )}
            </div>

            {activeAccount ? (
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
                      src={activeAccount.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=avatar'}
                      alt={activeAccount.username}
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
                      {activeAccount.displayName || activeAccount.username}
                    </h4>
                    <p
                      className="text-xs truncate font-mono mt-0.5"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      @{activeAccount.username}
                    </p>
                  </div>

                  {/* Rightmost: Actions (Unuse / Drop, Logout) */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onRemoveFromPresenceList(activeAccount.id)
                        addLog('info', `Presence account removed: ${activeAccount.displayName || activeAccount.username} (${activeAccount.id})`)
                        window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
                          detail: { activeAccountIds: presenceAccountIds.filter(id => id !== activeAccount.id) },
                        }))
                      }}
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
                      onClick={() => setAccountToDelete(activeAccount)}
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
            ) : (
              <div
                className="p-4 rounded-2xl border text-center space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <UserCheck className="w-5 h-5 mx-auto opacity-50" />
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {t.pages.accounts.body.hasAccount.noActiveAccount}
                </p>
              </div>
            )}
          </section>

          {/* Bottom Section: Accounts List */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {t.pages.accounts.body.hasAccount.storedAccounts} ({inactiveAccounts.length})
              </span>
            </div>

            {inactiveAccounts.length === 0 ? (
              <div
                className="p-5 rounded-2xl border text-center my-2"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {t.pages.accounts.body.hasAccount.buttons.addAccount}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {inactiveAccounts.map(account => (
                  <div
                    key={account.id}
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
                        onClick={() => {
                          if (presenceAccountIds.includes(account.id)) {
                            onRemoveFromPresenceList(account.id)
                            addLog('info', `Presence account removed: ${account.displayName || account.username} (${account.id})`)
                            window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
                              detail: { activeAccountIds: presenceAccountIds.filter(id => id !== account.id) },
                            }))
                          } else {
                            onAddToPresenceList(account.id)
                            addLog('info', `Presence account added: ${account.displayName || account.username} (${account.id})`)
                            window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
                              detail: { activeAccountIds: [...presenceAccountIds, account.id] },
                            }))
                          }
                        }}
                        title={presenceAccountIds.includes(account.id)
                          ? t.pages.accounts.body.hasAccount.buttons.added
                          : t.pages.accounts.body.hasAccount.buttons.add}
                        aria-label={presenceAccountIds.includes(account.id)
                          ? t.pages.accounts.body.hasAccount.buttons.added
                          : t.pages.accounts.body.hasAccount.buttons.add}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer active:scale-95"
                        style={{
                          backgroundColor: presenceAccountIds.includes(account.id)
                            ? 'var(--color-accent-subtle)'
                            : 'var(--color-bg-elevated)',
                          borderColor: presenceAccountIds.includes(account.id)
                            ? 'var(--color-accent)'
                            : 'var(--color-border)',
                          color: presenceAccountIds.includes(account.id)
                            ? 'var(--color-accent)'
                            : 'var(--color-text-base)',
                        }}
                      >
                        {presenceAccountIds.includes(account.id)
                          ? <Check className="w-3.5 h-3.5" />
                          : <Plus className="w-3.5 h-3.5" />}
                        <span>{presenceAccountIds.includes(account.id)
                          ? t.pages.accounts.body.hasAccount.buttons.added
                          : t.pages.accounts.body.hasAccount.buttons.add}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAccountToDelete(account)}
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
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* FAB Discord Button (Shows only if at least 1 account is logged in) */}
      {accounts.length > 0 && (
        <button
          type="button"
          onClick={() => setIsLoginModalOpen(true)}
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
      )}

      {/* Discord Login Modal */}
      <Modal
        isOpen={isLoginModalOpen}
        onClose={() => {
          setIsLoginModalOpen(false)
          setLoginError('')
        }}
          title={t.modals.discordLogin.title}
      >
        <div className="space-y-4">
          {/* Quick In-App Login Portal Card */}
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
                onClick={handleOpenLoginPortal}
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

          {isValidatingToken && (
            <p className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {t.modals.discordLogin.content.verifying}
            </p>
          )}
          {loginError && <p className="text-xs text-red-400">{loginError}</p>}
      </div>
    </Modal>

      {/* Delete / Logout Confirmation Modal */}
      <Modal
        isOpen={Boolean(accountToDelete)}
        onClose={() => setAccountToDelete(null)}
        title={t.pages.accounts.body.hasAccount.modal.logout.title}
      >
        <div className="space-y-4">
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {t.pages.accounts.body.hasAccount.modal.logout.removePrefix}{' '}
            <strong style={{ color: 'var(--color-text-base)' }}>
              @{accountToDelete?.username}
            </strong>
            {t.pages.accounts.body.hasAccount.modal.logout.removeSuffix}
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAccountToDelete(null)}>
              {t.buttons.cancel}
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              {t.pages.accounts.body.hasAccount.modal.logout.confirmLogout}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
