import React from 'react';
import { FileEdit, Image as ImageIcon, LayoutTemplate, Sparkles } from 'lucide-react';
import { BulletinData } from '../types/bulletin';
import { AiAssistantTab } from './AiAssistantTab';
import { ContentTab } from './ContentTab';
import { IdentityTab } from './IdentityTab';
import { MediaTab } from './MediaTab';

export type EditorTabId = 'identity' | 'content' | 'media' | 'assistant';

interface EditorPanelProps {
  activeTab: EditorTabId;
  onTabChange: (tab: EditorTabId) => void;
  data: BulletinData;
  wordCount: number;
  isOverflowing: boolean;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
  onApplyDraft: (draft: {
    title: string;
    subtitle: string;
    articleBody: string;
    arabicQuote: string;
    quoteTranslation: string;
    quoteSource: string;
    wisdomTitle: string;
    wisdomContent: string;
  }) => void;
  onAppendContinuation: (continuationBody: string) => void;
  onApplyCondensed: (result: {
    title: string;
    subtitle: string;
    articleBody: string;
  }) => void;
}

const TABS: { id: EditorTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'identity', label: 'Identitas & Layout', icon: LayoutTemplate },
  { id: 'content', label: 'Isi Konten', icon: FileEdit },
  { id: 'media', label: 'Background & Gambar', icon: ImageIcon },
  { id: 'assistant', label: 'Asisten AI', icon: Sparkles },
];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  activeTab,
  onTabChange,
  data,
  wordCount,
  isOverflowing,
  onChange,
  onApplyDraft,
  onAppendContinuation,
  onApplyCondensed,
}) => {
  return (
    <aside className="no-print flex w-full flex-col border-b border-slate-200 bg-white lg:h-[calc(100vh-61px)] lg:w-[45%] lg:border-r lg:border-b-0">
      {/* Tab Navigasi */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 sm:px-5">
        <div
          role="tablist"
          aria-label="Navigasi Editor Buletin"
          className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/70 p-1"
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
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten Tab dengan Scroll Independen */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {activeTab === 'identity' && <IdentityTab data={data} onChange={onChange} />}
        {activeTab === 'content' && (
          <ContentTab data={data} wordCount={wordCount} onChange={onChange} />
        )}
        {activeTab === 'media' && <MediaTab data={data} onChange={onChange} />}
        {activeTab === 'assistant' && (
          <AiAssistantTab
            currentTitle={data.articleTitle}
            currentSubtitle={data.articleSubtitle}
            currentBody={data.articleBody}
            wordCount={wordCount}
            paperSize={data.paperSize}
            isOverflowing={isOverflowing}
            onApplyDraft={onApplyDraft}
            onAppendContinuation={onAppendContinuation}
            onApplyCondensed={onApplyCondensed}
          />
        )}
      </div>
    </aside>
  );
};
