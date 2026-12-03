import React from 'react'
import { ExternalLink } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'

const LIBRARIES = [
  { name: 'Tauri v2', descKey: 'tauri', url: 'https://v2.tauri.app' },
  { name: 'Rust Tokio', descKey: 'tokio', url: 'https://tokio.rs' },
  { name: 'Discord Social SDK', descKey: 'sdk', url: 'https://discord.com/developers/docs/social-sdk/index.html' },
  { name: 'React 19', descKey: 'react', url: 'https://react.dev' },
  { name: 'Tailwind CSS v4', descKey: 'tailwind', url: 'https://tailwindcss.com' },
  { name: 'Lucide Icons', descKey: 'lucide', url: 'https://lucide.dev' },
] as const

const CONTRIBUTORS = [
  { name: 'dead8309', avatar: 'https://avatars.githubusercontent.com/u/68665948?v=4', url: 'https://github.com/dead8309' },
  { name: 'kyrie25', avatar: 'https://avatars.githubusercontent.com/u/77577746?v=4', url: 'https://github.com/kyrie25' },
  { name: 'MegaSa1nt', avatar: 'https://avatars.githubusercontent.com/u/49565695?v=4', url: 'https://github.com/MegaSa1nt' },
  { name: 'kyoyacchi', avatar: 'https://avatars.githubusercontent.com/u/63583961?v=4', url: 'https://github.com/kyoyacchi' },
  { name: 'BlackusPL', avatar: 'https://avatars.githubusercontent.com/u/45206560?v=4', url: 'https://github.com/BlackusPL' },
  { name: 'SillyDark', avatar: 'https://avatars.githubusercontent.com/u/116559191?v=4', url: 'https://github.com/SillyDark' },
  { name: 'rukamori', avatar: 'https://avatars.githubusercontent.com/u/107134739?v=4', url: 'https://github.com/rukamori' },
  { name: 'adib-yg', avatar: 'https://avatars.githubusercontent.com/u/92677767?v=4', url: 'https://github.com/adib-yg' },
  { name: 'Keitalith', avatar: 'https://avatars.githubusercontent.com/u/70456337?v=4', url: 'https://github.com/Keitalith' },
  { name: 'Hiyurin', avatar: 'https://avatars.githubusercontent.com/u/99401538?v=4', url: 'https://github.com/Hiyurin' },
  { name: 'Luiizx', avatar: 'https://avatars.githubusercontent.com/u/78708921?v=4', url: 'https://github.com/Luiizx' },
  { name: 'Sencaid', avatar: 'https://avatars.githubusercontent.com/u/146421267?v=4', url: 'https://github.com/Sencaid' },
  { name: 'Szafranek13', avatar: 'https://avatars.githubusercontent.com/u/53099243?v=4', url: 'https://github.com/Szafranek13' },
  { name: 'alecchangod', avatar: 'https://avatars.githubusercontent.com/u/88945170?v=4', url: 'https://github.com/alecchangod' },
  { name: 'clxf12', avatar: 'https://avatars.githubusercontent.com/u/123844876?v=4', url: 'https://github.com/clxf12' },
  { name: 'pachiris', avatar: 'https://avatars.githubusercontent.com/u/74104241?v=4', url: 'https://github.com/pachiris' },
  { name: 'fann22', avatar: 'https://avatars.githubusercontent.com/u/116457057?v=4', url: 'https://github.com/fann22' },
  { name: 'thijsi123', avatar: 'https://avatars.githubusercontent.com/u/64159148?v=4', url: 'https://github.com/thijsi123' },
  { name: 'OrdinaryEnder', avatar: 'https://avatars.githubusercontent.com/u/109149031?v=4', url: 'https://github.com/OrdinaryEnder' },
  { name: 'KeffSchwift', avatar: 'https://avatars.githubusercontent.com/u/141948346?v=4', url: 'https://github.com/KeffSchwift' },
  { name: 'Giasko0', avatar: 'https://avatars.githubusercontent.com/u/42590808?v=4', url: 'https://github.com/Giasko0' },
  { name: '0123-smallbottle', avatar: 'https://avatars.githubusercontent.com/u/82559028?v=4', url: 'https://github.com/0123-smallbottle' },
  { name: 'rootdevss', avatar: 'https://avatars.githubusercontent.com/u/230255491?v=4', url: 'https://github.com/rootdevss' },
  { name: 'mingokrb', avatar: 'https://avatars.githubusercontent.com/u/82242100?v=4', url: 'https://github.com/mingokrb' },
  { name: 'haz3d', avatar: 'https://avatars.githubusercontent.com/u/125324123?v=4', url: 'https://github.com/haz3d' },
  { name: 'Lqm1', avatar: 'https://avatars.githubusercontent.com/u/154405627?v=4', url: 'https://github.com/Lqm1' },
  { name: 'XanderID', avatar: 'https://avatars.githubusercontent.com/u/55838823?v=4', url: 'https://github.com/XanderID' },
  { name: 'Wans22', avatar: 'https://avatars.githubusercontent.com/u/82324747?v=4', url: 'https://github.com/Wans22' },
  { name: 'theOrangePaws', avatar: 'https://avatars.githubusercontent.com/u/135684633?v=4', url: 'https://github.com/theOrangePaws' },
  { name: 'ThanaReka', avatar: 'https://avatars.githubusercontent.com/u/96094922?v=4', url: 'https://github.com/ThanaReka' },
]

interface CreditsModalProps {
  open: boolean
  onClose: () => void
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation()
  const openExternal = (url: string) => openExternalUrl(url)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.cardInfo.credits}
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {/* Section 1: Kruzty Dynamics Maintainer */}
        <div className="space-y-2">
          <h5
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {t.modals.settings.credits.developerSection}
          </h5>
          <div
            className="p-3 rounded-xl border flex items-center gap-3"
            onClick={() => openExternal('https://github.com/LlanderSei')}
            role="link"
            tabIndex={0}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') openExternal('https://github.com/LlanderSei')
            }}
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            <img
              src="https://avatars.githubusercontent.com/u/126699188?v=4"
              alt="Seiraneko"
              className="w-10 h-10 rounded-full border-2"
              style={{ borderColor: 'var(--color-accent)' }}
            />
            <div className="min-w-0">
              <h6 className="text-xs font-bold leading-tight">Seiraneko</h6>
              <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                {t.modals.settings.credits.maintainerRole}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Libraries Used */}
        <div className="space-y-2">
          <h5
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {t.modals.settings.credits.librariesSection}
          </h5>
          <div className="space-y-1 text-xs">
            {LIBRARIES.map(lib => (
              <div
                key={lib.name}
                onClick={() => openExternal(lib.url)}
                className="p-2.5 rounded-xl border flex items-center justify-between cursor-pointer hover:border-[var(--color-accent)] transition-colors"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="min-w-0">
                  <span className="font-semibold">{lib.name}</span>
                  <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {t.modals.settings.credits.libraries[lib.descKey]}
                  </p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Kizzy Contributors */}
        <div className="space-y-2">
          <h5
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {t.modals.settings.credits.contributorsSection}
          </h5>
          <div
            onClick={() => openExternal('https://github.com/dead8309/Kizzy')}
            className="p-2.5 rounded-xl border flex items-center justify-between cursor-pointer hover:border-[var(--color-accent)] transition-colors text-xs"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            <span className="font-medium">{t.pages.settings.cardInfo.repository}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            {CONTRIBUTORS.map(c => (
              <div
                key={c.name}
                onClick={() => openExternal(c.url)}
                className="p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer hover:border-[var(--color-accent)] transition-colors"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <img
                  src={c.avatar}
                  alt={c.name}
                  className="w-8 h-8 rounded-full border"
                  style={{ borderColor: 'var(--color-border)' }}
                />
                <span className="text-[10px] font-semibold truncate w-full">{c.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <Button variant="ghost" className="w-full" onClick={onClose}>
            {t.buttons.close}
          </Button>
        </div>
      </div>
    </Modal>
  )
}