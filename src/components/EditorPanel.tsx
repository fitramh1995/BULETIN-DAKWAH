import React from 'react';
import { FileEdit, Image as ImageIcon, LayoutTemplate } from 'lucide-react';
import { BulletinData } from '../types/bulletin';
import { ContentTab } from './ContentTab';
import { IdentityTab } from './IdentityTab';
import { MediaTab } from './MediaTab';

export type EditorTabId = 'identity' | 'content' | 'media';

interface EditorPanelProps {
  activeTab: EditorTabId;
  onTabChange: (tab: EditorTabId) => void;
  data: BulletinData;
  wordCount: number;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

const TABS: {
  id: EditorTabId;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'identity', label: 'Identitas & Layout', mobileLabel: 'Layout & Kop', icon: LayoutTemplate },
  { id: 'content', label: 'Isi Konten', mobileLabel: 'Isi Konten', icon: FileEdit },
  { id: 'media', label: 'Background & Gambar', mobileLabel: 'Background', icon: ImageIcon },
];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  activeTab,
  onTabChange,
  data,
  wordCount,
  onChange,
}) => {
  return (
    <aside className="no-print flex w-full min-w-0 flex-col border-b border-slate-200 bg-white lg:h-[calc(100dvh-61px)] lg:w-[45%] lg:border-r lg:border-b-0">
      {/* Tab Navigasi */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-3 py-2 sm:px-5 sm:py-2.5">
        <div
          role="tablist"
          aria-label="Navigasi Editor Buletin"
          className="grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer sm:min-h-[38px] sm:flex-row sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-xs ${
                  active
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden leading-tight text-center">{tab.mobileLabel}</span>
                <span className="hidden sm:inline truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten Tab: mengalir alami di HP agar scroll halaman lancar, scroll independen di desktop */}
      <div className="px-3.5 py-4 sm:px-6 sm:py-5 lg:flex-1 lg:overflow-y-auto lg:overscroll-y-contain">
        {activeTab === 'identity' && <IdentityTab data={data} onChange={onChange} />}
        {activeTab === 'content' && (
          <ContentTab data={data} wordCount={wordCount} onChange={onChange} />
        )}
        {activeTab === 'media' && <MediaTab data={data} onChange={onChange} />}
      </div>
    </aside>
  );
};
