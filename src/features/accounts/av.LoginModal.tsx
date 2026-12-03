import React from 'react'
import { ShieldCheck, Loader2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { DiscordIcon } from '../../components/DiscordIcon'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'

interface LoginModalProps {
  open: boolean
  isValidatingToken: boolean
  loginError: string
  onClose: () => void
  onOpenPortal: () => void
}

export const LoginModal: React.FC<LoginModalProps> = ({
  open,
  isValidatingToken,
  loginError,
  onClose,
  onOpenPortal,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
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

        {isValidatingToken && (
          <p className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {t.modals.discordLogin.content.verifying}
          </p>
        )}
        {loginError && <p className="text-xs text-red-400">{loginError}</p>}
      </div>
    </Modal>
  )
}