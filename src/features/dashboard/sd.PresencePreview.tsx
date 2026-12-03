import React, { useEffect, useState } from 'react'
import {
  PowerOff,
  Radio,
  Ellipsis,
  Gamepad2,
  Pause,
  Play,
  AppWindow,
  MonitorPlay,
  Music2,
} from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

export interface PresenceStatus {
  active?: boolean
  title?: string
  details?: string
  state?: string
  domain?: string
  activityType?: number
  playbackState?: string
  appName?: string
  mediaType?: string
  mediaPositionMs?: number
  mediaDurationMs?: number
  mediaUpdatedAt?: number
  playbackRate?: number
  sessionStartedAt?: number
  smallText?: string
  smallImage?: string
  bigText?: string
  bigImage?: string
  iconUrl?: string
  iconData?: string
  buttons?: Array<{ label: string; url: string }>
}

interface PresencePreviewProps {
  enabled: boolean
  status?: PresenceStatus | null
}

export const PresencePreview: React.FC<PresencePreviewProps> = ({ enabled, status }) => {
  const { t } = useTranslation()
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const activityTypeLabels: Record<number, string> = {
    0: 'Playing',
    2: 'Listening',
    3: 'Watching',
    5: 'Competing in',
  }
  const hasActivity = Boolean(enabled && status?.active !== false && status?.domain && status.domain !== 'idle' && status?.title)
  const imageSource = status?.bigImage?.startsWith('https://') || status?.bigImage?.startsWith('http://')
    ? status.bigImage
    : status?.iconData
  const smallImageSource = status?.smallImage?.startsWith('https://') || status?.smallImage?.startsWith('http://') || status?.smallImage?.startsWith('data:image/')
    ? status.smallImage
    : null
  const MediaAssetIcon = status?.smallImage === 'mediaplay'
    ? Play
    : status?.smallImage === 'mediapause'
      ? Pause
      : null
  const ActivityIcon = status?.domain === 'media'
    ? (status.mediaType === 'video' ? MonitorPlay : Music2)
    : status?.domain === 'app' ? Gamepad2 : AppWindow
  const mediaHeader = status?.mediaType === 'video' ? 'Watching' : 'Listening to'
  const isMediaSession = status?.domain === 'media'
  const listeningWatchingCompetingLabels: Record<number, string> = {
    2: 'Listening to',
    3: 'Watching',
    5: 'Competing in',
  }
  const listeningWatchingCompetingHeader = isMediaSession
    ? mediaHeader
    : listeningWatchingCompetingLabels[status?.activityType ?? -1] || null
  const hasShiftableContent = Boolean(status?.details || status?.state || status?.bigText)
  const shouldShiftFields = listeningWatchingCompetingHeader !== null && hasShiftableContent
  const activityHeaderText = !hasActivity
    ? 'Activity Preview'
    : listeningWatchingCompetingHeader
      ? shouldShiftFields
        ? `${listeningWatchingCompetingHeader} ${status?.title ?? ''}`.trim()
        : listeningWatchingCompetingHeader
      : activityTypeLabels[status?.activityType ?? 0] || 'Playing'
  const activityTitleText = shouldShiftFields ? status?.details : status?.title
  const activityDetailsText = shouldShiftFields ? status?.state : status?.details
  const activityStateText = shouldShiftFields ? status?.bigText : status?.state
  const elapsedMediaPosition = Math.max(0, (status?.mediaPositionMs || 0) + (
    status?.playbackState === 'Playing' && status.mediaUpdatedAt
      ? (now - status.mediaUpdatedAt) * (status.playbackRate || 1)
      : 0
  ))
  const mediaDuration = Math.max(0, status?.mediaDurationMs || 0)
  const boundedMediaPosition = mediaDuration > 0 ? Math.min(elapsedMediaPosition, mediaDuration) : elapsedMediaPosition
  const progressPercent = mediaDuration > 0 ? Math.min(100, (boundedMediaPosition / mediaDuration) * 100) : 0
  const formatClock = (value: number) => {
    const seconds = Math.floor(Math.max(0, value) / 1000)
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainder = seconds % 60
    return hours > 0
      ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
      : `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
  }
  const sessionElapsed = status?.sessionStartedAt ? Math.max(0, now - status.sessionStartedAt) : 0
  const openPresenceButton = (url: string) => {
    const bridge = (window as Window & { AndroidNativeBridge?: { openExternalUrl?: (value: string) => void } }).AndroidNativeBridge
    if (bridge?.openExternalUrl) bridge.openExternalUrl(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="pt-2">
      {!enabled ? (
        <div
          className="p-8 rounded-2xl border text-center flex flex-col items-center justify-center space-y-2.5"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              color: 'var(--color-text-muted)',
            }}
          >
            <PowerOff className="w-5 h-5" />
          </div>
          <p className="text-xs max-w-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
            {t.pages.service.body.preview.stoppedDescription}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border p-4 text-left" style={{ backgroundColor: 'var(--color-bg-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}>
          <div className="mb-3 flex items-center justify-between text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <span>{activityHeaderText}</span>
            <Ellipsis className="h-4 w-4" />
          </div>
          {hasActivity ? (
            <>
            <div className="flex items-center gap-3">
              <div className="relative h-24 w-24 shrink-0">
                {imageSource ? (
                  <img src={imageSource} alt="Activity artwork" title={status?.bigText || undefined} className="h-full w-full rounded-lg object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-lg" style={{ backgroundColor: 'var(--color-bg-elevated)', color: 'var(--color-text-muted)' }}><ActivityIcon className="h-8 w-8" /></div>
                )}
                {(smallImageSource || MediaAssetIcon) && (
                  <div title={status?.smallImage || undefined} className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2" style={{ borderColor: 'var(--color-bg-surface)', backgroundColor: 'var(--color-bg-elevated)', color: 'var(--color-accent)' }}>
                    {smallImageSource
                      ? <img src={smallImageSource} alt="" title={status?.smallText || undefined} className="h-full w-full object-cover" />
                      : MediaAssetIcon && <MediaAssetIcon className="h-3.5 w-3.5" />}
                  </div>
                )}
              </div>
              <div className="min-w-0 space-y-0.5 text-[13px] leading-[1.35]" style={{ color: 'var(--color-text-muted)' }}>
                <div className="break-words font-semibold" style={{ color: 'var(--color-text-base)' }}>{activityTitleText}</div>
                {activityDetailsText && <div className="break-words">{activityDetailsText}</div>}
                {activityStateText && <div className="break-words">{activityStateText}</div>}
                {status?.domain === 'app' && status.sessionStartedAt && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs tabular-nums text-emerald-500">
                    <Gamepad2 className="h-4 w-4" />
                    <span>{formatClock(sessionElapsed)}</span>
                  </div>
                )}
                {status?.domain === 'media' && status.playbackState !== 'Playing' && status.sessionStartedAt && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                    <ActivityIcon className="h-4 w-4 shrink-0" />
                    <span>{formatClock(sessionElapsed)}</span>
                  </div>
                )}
              </div>
            </div>
            {status?.domain === 'media' && (
              status.playbackState === 'Playing' ? (
                <div className="mt-3 flex items-center gap-2 text-[11px] tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                  <span>{formatClock(boundedMediaPosition)}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-bg-elevated)' }}>
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${progressPercent}%`, backgroundColor: 'var(--color-accent)' }} />
                  </div>
                  <span>{mediaDuration > 0 ? formatClock(mediaDuration) : '--:--'}</span>
                </div>
              ) : null
            )}
            {!!status?.buttons?.length && (
              <div className="mt-3 flex w-full gap-2">
                {status.buttons.filter(button => /^https?:\/\//i.test(button.url)).map((button, index) => (
                  <button key={`${button.url}-${index}`} type="button" onClick={() => openPresenceButton(button.url)} className="min-w-0 flex-1 rounded-md border px-3 py-1.5 text-xs font-medium hover:opacity-80" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-elevated)', color: 'var(--color-text-base)' }}>{button.label}</button>
                ))}
              </div>
            )}
            </>
          ) : (
            <div className="flex items-center gap-3 py-1 text-sm" style={{ color: 'var(--color-text-muted)' }}>
              <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: 'var(--color-bg-elevated)' }}><Radio className="h-7 w-7" /></div>
              <span>{t.pages.service.body.preview.noPresence}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}