import React, { useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { useTranslation } from '../../i18n/useTranslation'
import { addLog } from '../accounts/discordAuth'

export interface FallbackFieldValues {
  customName: string
  customDetails: string
  customState: string
  customSmallText: string
  customSmallImage: string
  customBigText: string
  customBigImage: string
}

interface FallbackFieldsProps {
  values: FallbackFieldValues
  apiKey: string
  onChange: (patch: Partial<FallbackFieldValues>) => void
}

export const FallbackFields: React.FC<FallbackFieldsProps> = ({ values, apiKey, onChange }) => {
  const { t } = useTranslation()
  const [uploadingImage, setUploadingImage] = useState<'small' | 'big' | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const uploadFallbackImage = async (kind: 'small' | 'big', file: File) => {
    setUploadingImage(kind)
    setUploadProgress(0)
    const requestId = `fallback-${kind}-${Date.now()}`
    try {
      const imageBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('Could not read image.'))
        reader.onload = () => resolve(String(reader.result).split(',', 2)[1] || '')
        reader.readAsDataURL(file)
      })
      const unlisten = await listen<{ requestId: string; progress: number }>('imgbb-upload-progress', event => {
        if (event.payload.requestId === requestId) setUploadProgress(event.payload.progress)
      })
      try {
        addLog('info', `Fallback image upload started: kind=${kind} file=${file.name} bytes=${file.size} requestId=${requestId}`)
        const url = await invoke<string>('upload_app_icon', { imageBase64, imageName: file.name, apiKey: apiKey || null, requestId })
        addLog('info', `Fallback image upload successful: kind=${kind} url=${url}`)
        if (kind === 'small') onChange({ customSmallImage: url })
        else onChange({ customBigImage: url })
      } catch (error) {
        addLog('error', `Fallback image upload failed: kind=${kind} error=${error instanceof Error ? error.message : String(error)}`)
        throw error
      } finally {
        unlisten()
      }
    } catch (error) {
      window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: error instanceof Error ? error.message : 'Image upload failed.' } }))
    } finally {
      setUploadingImage(null)
    }
  }

  return (
    <div
      className="p-3 rounded-xl border space-y-2 mt-2 animate-in fade-in duration-150"
      style={{
        backgroundColor: 'var(--color-bg-elevated)',
        borderColor: 'var(--color-border)',
      }}
    >
      <span className="text-[11px] font-semibold block text-[var(--color-accent)]">
        {t.subPages.application.presenceConfig.outsidePolicies.fallbackPresence}
      </span>

      <div>
        <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.application.presenceConfig.fallbackFields.activityName}
        </label>
        <input
          type="text"
          value={values.customName}
          onChange={e => onChange({ customName: e.target.value })}
          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.application.presenceConfig.fallbackFields.details}
        </label>
        <input
          type="text"
          value={values.customDetails}
          onChange={e => onChange({ customDetails: e.target.value })}
          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.application.presenceConfig.fallbackFields.state}
        </label>
        <input
          type="text"
          value={values.customState}
          onChange={e => onChange({ customState: e.target.value })}
          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
        />
      </div>

      {([
        [t.subPages.application.presenceConfig.fallbackFields.smallText, values.customSmallText, (v: string) => onChange({ customSmallText: v })],
        [t.subPages.application.presenceConfig.fallbackFields.bigText, values.customBigText, (v: string) => onChange({ customBigText: v })],
      ] as const).map(([label, value, setter]) => (
        <div key={label}>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>{label}</label>
          <input type="text" value={value} onChange={event => setter(event.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden" style={{ backgroundColor: 'var(--color-bg-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }} />
        </div>
      ))}

      {([
        [t.subPages.application.presenceConfig.fallbackFields.smallImage, values.customSmallImage, (v: string) => onChange({ customSmallImage: v }), 'small'],
        [t.subPages.application.presenceConfig.fallbackFields.bigImage, values.customBigImage, (v: string) => onChange({ customBigImage: v }), 'big'],
      ] as const).map(([label, value, setter, kind]) => (
        <div key={label}>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>{label}</label>
          <div className="flex gap-2">
            <input type="url" value={value} onChange={event => setter(event.target.value)} className="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden" style={{ backgroundColor: 'var(--color-bg-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }} placeholder={t.subPages.application.presenceConfig.fallbackFields.imageUrl} />
            <label className="p-2 rounded-lg border cursor-pointer" title={`${t.subPages.application.presenceConfig.fallbackFields.uploadImage} ${label}`} style={{ borderColor: 'var(--color-border)' }}>
              {uploadingImage === kind ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              <input type="file" accept="image/*" className="hidden" disabled={uploadingImage !== null} onChange={event => { const file = event.target.files?.[0]; if (file) void uploadFallbackImage(kind, file); event.currentTarget.value = '' }} />
            </label>
          </div>
        </div>
      ))}
      {uploadingImage && <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{t.subPages.application.presenceConfig.fallbackFields.uploadingImage} {uploadProgress}%</div>}
    </div>
  )
}