import React, { useState } from 'react'
import {
  Info,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'
import appIcon from '../../../src-tauri/icons/icon.png'

function formatDisplayVersion(version: string): string {
  const match = version.trim().match(/^v?(\d+)\.(\d+)(?:\.\d+)?(?:[-+].*)?$/)
  return match ? `${match[1]}.${match[2]}` : version
}

interface AppInfoCardProps {
  version: string
  onOpenCredits: () => void
}

export const AppInfoCard: React.FC<AppInfoCardProps> = ({ version, onOpenCredits }) => {
  const { t } = useTranslation()
  const [isLearnMoreExpanded, setIsLearnMoreExpanded] = useState(false)
  const openExternal = (url: string) => openExternalUrl(url)

  const accordionLinks = [
    {
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />,
      label: t.modals.discordLogin.content.privacyPolicy,
      url: 'https://github.com/LlanderSei/Kruzty-Dynamics/blob/master/PRIVACY.md',
    },
    {
      icon: <Sparkles className="w-3.5 h-3.5 text-blue-400" />,
      label: t.pages.settings.cardInfo.repository,
      url: 'https://github.com/LlanderSei/Kruzty-Dynamics',
    },
    {
      icon: <Info className="w-3.5 h-3.5 text-amber-400" />,
      label: t.pages.settings.cardInfo.latestRelease,
      url: 'https://github.com/LlanderSei/Kruzty-Dynamics/releases',
    },
    {
      icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />,
      label: t.pages.settings.cardInfo.submitIssue,
      url: 'https://github.com/LlanderSei/Kruzty-Dynamics/issues',
    },
  ]

  return (
    <div
      className="p-4 rounded-2xl border flex flex-col items-center text-center space-y-3 transition-colors shadow-sm"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* App Icon */}
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md relative"
        style={{
          backgroundColor: 'var(--color-accent-subtle)',
          border: '2px solid var(--color-accent)',
        }}
      >
        <img src={appIcon} alt="Kruzty Dynamics app icon" className="h-full w-full rounded-[inherit] object-cover" />
        <span
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 bg-emerald-500"
          style={{ borderColor: 'var(--color-bg-surface)' }}
        />
      </div>

      {/* 2-col Grid Info */}
      <div className="grid grid-cols-2 gap-2 w-full pt-1 text-xs">
        <div
          className="min-w-0 flex self-stretch items-center justify-center break-words rounded-xl border px-2 py-1.5 text-center text-xs font-medium leading-tight"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        >
          {t.pages.settings.cardInfo.version.replace('{version}', formatDisplayVersion(version))}
        </div>
        <div
          className="min-w-0 flex self-stretch items-center justify-center break-words rounded-xl border px-2 py-1.5 text-center text-xs font-medium leading-tight"
          onClick={() => openExternal('https://github.com/LlanderSei')}
          role="link"
          tabIndex={0}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') openExternal('https://github.com/LlanderSei')
          }}
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        >
          {t.pages.settings.cardInfo.developedBy} Seiraneko
        </div>
      </div>

      {/* Full-width Architecture Description */}
      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {t.pages.settings.cardInfo.architecture}
      </p>

      {/* Expand / Hide Accordion Button */}
      <div className="w-full pt-1">
        <button
          type="button"
          onClick={() => setIsLearnMoreExpanded(!isLearnMoreExpanded)}
          className="w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all cursor-pointer hover:border-[var(--color-accent)]"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        >
          <div className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
            <span>{t.pages.settings.cardInfo.learnMore}</span>
          </div>
          {isLearnMoreExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {/* Accordion Content */}
        {isLearnMoreExpanded && (
          <div
            className="mt-2 p-2 rounded-xl border space-y-1 text-left text-xs transition-all"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            {accordionLinks.map(link => (
              <button
                key={link.url}
                type="button"
                onClick={() => openExternal(link.url)}
                className="w-full p-2 rounded-lg flex items-center justify-between hover:bg-[var(--color-accent-subtle)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {link.icon}
                  <span>{link.label}</span>
                </span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenCredits}
              className="w-full p-2 rounded-lg flex items-center justify-between hover:bg-[var(--color-accent-subtle)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="text-sm">🎖️</span>
                <span>{t.pages.settings.cardInfo.credits}</span>
              </span>
              <span className="text-[11px] font-semibold" style={{ color: 'var(--color-accent)' }}>
                {t.tags.view}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}