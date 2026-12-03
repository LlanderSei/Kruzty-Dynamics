import React from 'react'

interface SectionHeaderProps {
  title: string
  desc: string
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, desc }) => (
  <div className="flex items-center justify-between">
    <h2
      className="text-xs font-bold uppercase tracking-wider"
      style={{ color: 'var(--color-text-muted)' }}
    >
      {title}
    </h2>
    <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
      {desc}
    </span>
  </div>
)