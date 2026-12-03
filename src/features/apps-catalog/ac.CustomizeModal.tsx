import React, { useRef, useState } from 'react'
import { RotateCcw, Upload, Loader2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { Switch } from '../../components/Switch'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { useTranslation } from '../../i18n/useTranslation'
import { addLog } from '../accounts/discordAuth'
import type { ActivityType, AppActivityTypeSelection, AppProfile, AppStatusSelection } from '../../types'
import { PLATFORM_OPTIONS } from './ac.shared'

async function uploadIconToImgBB(
  file: File,
  apiKey: string,
  requestId: string,
  onProgress: (progress: number) => void
): Promise<string> {
  const imageBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.onload = () => {
      const dataUrl = reader.result
      const image = typeof dataUrl === 'string' ? dataUrl.split(',', 2)[1] : ''
      if (image) resolve(image)
      else reject(new Error('The selected file is not a valid image.'))
    }
    reader.readAsDataURL(file)
  })

  const unlisten = await listen<{
    requestId: string
    loaded: number
    total: number
    progress: number
  }>('imgbb-upload-progress', event => {
    if (event.payload.requestId === requestId) onProgress(event.payload.progress)
  })
  try {
    addLog('info', `Custom app icon upload started: file=${file.name} bytes=${file.size} requestId=${requestId}`)
    const url = await invoke<string>('upload_app_icon', {
      imageBase64,
      imageName: file.name,
      apiKey: apiKey || null,
      requestId,
    })
    addLog('info', `Custom app icon upload successful: file=${file.name} url=${url}`)
    return url
  } catch (error) {
    addLog('error', `Custom app icon upload failed: file=${file.name} error=${error instanceof Error ? error.message : String(error)}`)
    throw error
  } finally {
    unlisten()
  }
}

interface CustomizeModalProps {
  app: AppProfile
  appIcons: Record<string, string>
  apiKey: string
  onClose: () => void
  onSave: (profile: AppProfile) => void
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  app,
  appIcons,
  apiKey,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation()
  const [editProjectedName, setEditProjectedName] = useState(app.projectedName)
  const [editActivityType, setEditActivityType] = useState<AppActivityTypeSelection>(app.activityType ?? 'global')
  const [editActivityStatus, setEditActivityStatus] = useState<AppStatusSelection>(app.activityStatus ?? 'global')
  const [editPlatform, setEditPlatform] = useState(app.platform || 'Android')
  const [editCustomButtons, setEditCustomButtons] = useState(Boolean(app.buttons?.length))
  const [button1Label, setButton1Label] = useState(app.buttons?.[0]?.label || '')
  const [button1Url, setButton1Url] = useState(app.buttons?.[0]?.url || '')
  const [button2Label, setButton2Label] = useState(app.buttons?.[1]?.label || '')
  const [button2Url, setButton2Url] = useState(app.buttons?.[1]?.url || '')
  const [editIconOverride, setEditIconOverride] = useState(app.iconOverride || '')
  const [editCustomDetailsEnabled, setEditCustomDetailsEnabled] = useState(Boolean(app.customDetailsEnabled))
  const [editCustomDetails, setEditCustomDetails] = useState(app.customDetails || '')
  const [editCustomState, setEditCustomState] = useState(app.customState || '')
  const [editCustomSmallEnabled, setEditCustomSmallEnabled] = useState(Boolean(app.customSmallEnabled))
  const [editCustomSmallText, setEditCustomSmallText] = useState(app.customSmallText || '')
  const [editCustomSmallUrl, setEditCustomSmallUrl] = useState(app.customSmallUrl || '')
  const [iconUploadProgress, setIconUploadProgress] = useState<number | null>(null)
  const [iconUploadError, setIconUploadError] = useState('')
  const iconPickerRef = useRef<HTMLInputElement>(null)
  const smallImagePickerRef = useRef<HTMLInputElement>(null)

  const handleSmallImageFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setIconUploadError(t.service.imgbb.chooseImage)
      return
    }
    if (file.size > 32 * 1024 * 1024) {
      setIconUploadError(t.service.imgbb.imageTooLarge)
      return
    }
    setIconUploadError('')
    setIconUploadProgress(0)
    try {
      const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      const url = await uploadIconToImgBB(file, apiKey, requestId, setIconUploadProgress)
      setEditCustomSmallUrl(url)
      setIconUploadProgress(100)
      window.setTimeout(() => setIconUploadProgress(null), 900)
    } catch (error) {
      setIconUploadProgress(null)
      setIconUploadError(error instanceof Error ? error.message : t.service.imgbb.imageUploadFailed)
    }
  }

  const handleIconFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setIconUploadError(t.service.imgbb.chooseImage)
      return
    }
    if (file.size > 32 * 1024 * 1024) {
      setIconUploadError(t.service.imgbb.imageTooLarge)
      return
    }
    setIconUploadError('')
    setIconUploadProgress(0)
    try {
      const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      const url = await uploadIconToImgBB(file, apiKey, requestId, setIconUploadProgress)
      setEditIconOverride(url)
      setIconUploadProgress(100)
      window.setTimeout(() => setIconUploadProgress(null), 900)
    } catch (error) {
      setIconUploadProgress(null)
      setIconUploadError(error instanceof Error ? error.message : t.service.imgbb.iconUploadFailed)
    }
  }

  const handleSave = () => {
    onSave({
      ...app,
      projectedName: editProjectedName.trim() || app.systemLabel,
      activityType: editActivityType,
      activityStatus: editActivityStatus,
      platform: editPlatform,
      iconOverride: editIconOverride || undefined,
      customDetailsEnabled: editCustomDetailsEnabled,
      customDetails: editCustomDetails,
      customState: editCustomState,
      customSmallEnabled: editCustomSmallEnabled,
      customSmallText: editCustomSmallText,
      customSmallUrl: editCustomSmallUrl,
      buttons: editCustomButtons
        ? [
            { label: button1Label.trim(), url: button1Url.trim() },
            { label: button2Label.trim(), url: button2Url.trim() },
          ].filter(button => button.label && button.url)
        : [],
    })
  }

  const icon = app.iconOverride || appIcons[app.packageName]

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${t.subPages.application.catalogue.modal.appProfileCustomization.title} ${app.systemLabel}`}
      subtitle={t.subPages.application.catalogue.modal.appProfileCustomization.subtitle}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose} disabled={iconUploadProgress !== null}>
            {t.buttons.cancel}
          </Button>
          <Button size="sm" variant="primary" onClick={handleSave} disabled={iconUploadProgress !== null}>
            {t.buttons.apply}
          </Button>
        </div>
      }
    >
      <div className="divide-y text-xs" style={{ borderColor: 'var(--color-border)' }}>
        {/* 3-Col Header Grid: Icon | Projected Name | Reset */}
        <div className="flex items-end gap-2.5 pb-3.5">
          {/* App icon picker and reset */}
          <div className="relative h-12 w-12 shrink-0">
            <button
              type="button"
              disabled={iconUploadProgress !== null}
              onClick={() => iconPickerRef.current?.click()}
              className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border-2 text-lg font-bold"
              title={t.subPages.application.catalogue.modal.appProfileCustomization.buttons.chooseIcon}
              aria-label={`Choose icon for ${app.systemLabel}`}
              style={{
                borderColor: 'var(--color-border)',
                backgroundColor: 'var(--color-bg-elevated)',
                color: 'var(--color-accent)',
              }}
            >
              {editIconOverride || icon ? (
                <img
                  src={editIconOverride || icon!}
                  alt={`${app.systemLabel} icon`}
                  className="h-full w-full object-cover"
                />
              ) : (
                app.systemLabel.trim().charAt(0).toUpperCase() || '?'
              )}
            </button>
            {editIconOverride && (
              <button
                type="button"
                disabled={iconUploadProgress !== null}
                onClick={() => setEditIconOverride('')}
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border shadow"
                title={t.subPages.application.catalogue.modal.appProfileCustomization.buttons.resetIcon}
                aria-label={t.subPages.application.catalogue.modal.appProfileCustomization.buttons.resetIcon}
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
            <input
              ref={iconPickerRef}
              type="file"
              accept="image/*"
              disabled={iconUploadProgress !== null}
              className="hidden"
              onChange={handleIconFileChange}
            />
          </div>

          {/* Projected App Name input */}
          <div className="flex-1 min-w-0">
            <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--color-text-muted)' }}>
              {t.subPages.application.catalogue.modal.appProfileCustomization.projectedName}
            </label>
            <input
              type="text"
              value={editProjectedName}
              onChange={e => setEditProjectedName(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border focus:outline-hidden text-xs"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-base)',
              }}
            />
          </div>

          {/* Reset to Original Name Button */}
          <button
            type="button"
            onClick={() => setEditProjectedName(app.systemLabel)}
            className="h-9 w-9 rounded-xl border shrink-0 flex items-center justify-center transition-all hover:border-[var(--color-accent)]"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
            title={t.subPages.application.catalogue.modal.appProfileCustomization.buttons.resetLabel}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
        {iconUploadError && (
          <p className="pb-2 text-[10px] text-red-400" role="alert">{iconUploadError}</p>
        )}

        {/* Activity Type Dropdown */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className="text-xs font-semibold shrink-0">{t.labels.activityType}</label>
          <div className="w-48 sm:w-56 shrink-0">
            <Select
              value={editActivityType}
              onChange={e =>
                setEditActivityType(
                  e.target.value === 'global' ? 'global' : (Number(e.target.value) as ActivityType)
                )
              }
              fullWidth={true}
            >
              <option value="global">{t.choices.globalDefault}</option>
              <option value={0}>{t.choices.activityType.playing}</option>
              <option value={2}>{t.choices.activityType.listening}</option>
              <option value={3}>{t.choices.activityType.watching}</option>
              <option value={5}>{t.choices.activityType.competing}</option>
            </Select>
          </div>
        </div>

        {/* Activity Status Dropdown */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className="text-xs font-semibold shrink-0">{t.labels.activityStatus}</label>
          <div className="w-48 sm:w-56 shrink-0">
            <Select
              value={editActivityStatus}
              onChange={e => setEditActivityStatus(e.target.value as AppStatusSelection)}
              fullWidth={true}
            >
              <option value="global">{t.choices.globalDefault}</option>
              <option value="online">{t.choices.activityStatus.online}</option>
              <option value="idle">{t.choices.activityStatus.idle}</option>
              <option value="dnd">{t.choices.activityStatus.dnd}</option>
              <option value="offline">{t.choices.activityStatus.offline}</option>
              <option value="invisible">{t.choices.activityStatus.invisible}</option>
              <option value="streaming">{t.choices.activityStatus.streaming}</option>
            </Select>
          </div>
        </div>

        {/* Platform Type Dropdown */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className="text-xs font-semibold shrink-0">{t.labels.platformType}</label>
          <div className="w-48 sm:w-56 shrink-0">
            <Select
              value={editPlatform}
              onChange={e => setEditPlatform(e.target.value)}
              fullWidth={true}
            >
              {PLATFORM_OPTIONS.map(p => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Custom Details & State */}
        <div className="py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-xs">{t.labels.customDetailsState}</span>
            <Switch
              checked={editCustomDetailsEnabled}
              onChange={setEditCustomDetailsEnabled}
              aria-label={t.subPages.application.catalogue.modal.appProfileCustomization.switchToggle.details}
            />
          </div>
          {editCustomDetailsEnabled && (
            <div className="space-y-2">
              <input
                type="text"
                value={editCustomDetails}
                onChange={e => setEditCustomDetails(e.target.value)}
                placeholder={`${t.placeholders.details} (AppDetails)`}
                className="w-full h-9 px-3 rounded-xl border text-xs focus:outline-hidden"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}
              />
              <input
                type="text"
                value={editCustomState}
                onChange={e => setEditCustomState(e.target.value)}
                placeholder={`${t.placeholders.state} (AppState)`}
                className="w-full h-9 px-3 rounded-xl border text-xs focus:outline-hidden"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}
              />
            </div>
          )}
        </div>

        {/* Custom Small Text and Image */}
        <div className="py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-xs">{t.labels.customSmallImage}</span>
            <Switch
              checked={editCustomSmallEnabled}
              onChange={setEditCustomSmallEnabled}
              aria-label={t.subPages.application.catalogue.modal.appProfileCustomization.switchToggle.small}
            />
          </div>
          {editCustomSmallEnabled && (
            <div className="space-y-2">
              <input
                type="text"
                value={editCustomSmallText}
                onChange={e => setEditCustomSmallText(e.target.value)}
                placeholder={`${t.placeholders.smallText} (AppSmallText)`}
                className="w-full h-9 px-3 rounded-xl border text-xs focus:outline-hidden"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  value={editCustomSmallUrl}
                  onChange={e => setEditCustomSmallUrl(e.target.value)}
                  placeholder={`${t.placeholders.smallImageUrl} (AppSmallUrl)`}
                  className="flex-1 min-w-0 h-9 px-3 rounded-xl border text-xs focus:outline-hidden"
                  style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}
                />
                <button
                  type="button"
                  disabled={iconUploadProgress !== null}
                  onClick={() => smallImagePickerRef.current?.click()}
                  className="h-9 w-9 shrink-0 flex items-center justify-center rounded-xl border"
                  style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                  title={t.buttons.uploadImage}
                  aria-label={t.buttons.uploadImage}
                >
                  <Upload className="w-4 h-4" />
                </button>
                <input
                  ref={smallImagePickerRef}
                  type="file"
                  accept="image/*"
                  disabled={iconUploadProgress !== null}
                  className="hidden"
                  onChange={handleSmallImageFileChange}
                />
              </div>
            </div>
          )}
        </div>

        {/* Custom Buttons Toggle */}
        <div className="py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="font-semibold block text-xs">{t.labels.customButtons}</span>
              <p className="text-[10px] truncate" style={{ color: 'var(--color-text-muted)' }}>
                {t.subPages.application.catalogue.modal.appProfileCustomization.customBtnDesc}
              </p>
            </div>
            <div className="shrink-0">
              <Switch
                checked={editCustomButtons}
                onChange={setEditCustomButtons}
                aria-label={t.subPages.application.catalogue.modal.appProfileCustomization.switchToggle.buttons}
              />
            </div>
          </div>

          {/* Expanded Button Fields */}
          {editCustomButtons && (
            <div className="space-y-2.5 pt-1">
              <div
                className="p-2.5 rounded-xl border space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="text-[11px] font-semibold">{t.labels.button1}</span>
                <input
                  type="text"
                  value={button1Label}
                  onChange={e => setButton1Label(e.target.value)}
                  placeholder={t.placeholders.labelExample}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-base)',
                  }}
                />
                <input
                  type="url"
                  value={button1Url}
                  onChange={e => setButton1Url(e.target.value)}
                  placeholder={t.placeholders.urlExample}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-base)',
                  }}
                />
              </div>

              <div
                className="p-2.5 rounded-xl border space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="text-[11px] font-semibold">{t.labels.button2}</span>
                <input
                  type="text"
                  value={button2Label}
                  onChange={e => setButton2Label(e.target.value)}
                  placeholder={t.placeholders.labelExample}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-base)',
                  }}
                />
                <input
                  type="url"
                  value={button2Url}
                  onChange={e => setButton2Url(e.target.value)}
                  placeholder={t.placeholders.urlExample}
                  className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-base)',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {iconUploadProgress !== null && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border p-3 shadow-xl"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        >
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2">
              {iconUploadProgress < 100 && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--color-accent)]" />}
              {t.subPages.application.catalogue.uploadProgress}
            </span>
            <span className="font-mono text-[var(--color-text-muted)]">{iconUploadProgress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-black/20">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-150"
              style={{ width: `${iconUploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </Modal>
  )
}