import React from 'react'
import { ChevronRight } from 'lucide-react'

interface LinkRowProps {
  title: string
  desc: string
  onClick: () => void
}

export const LinkRow: React.FC<LinkRowProps> = ({ title, desc, onClick }) => (
  <div
    onClick={onClick}
    className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all hover:border-[var(--color-accent)] active:scale-[0.99]"
    style={{
      backgroundColor: 'var(--color-bg-surface)',
      borderColor: 'var(--color-border)',
    }}
  >
    <div className="flex-1 min-w-0">
      <span className="text-xs font-bold block">{title}</span>
      <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
        {desc}
      </p>
    </div>
    <div className="p-1.5 rounded-xl border" style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}>
      <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />
    </div>
  </div>
)