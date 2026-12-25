import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import type {ExperienceLevel, LayoutNode, Track} from '../types/mindmap';

interface Props {
    isOpen: boolean;
    node: LayoutNode | null;
    track: Track;
    level: ExperienceLevel;
    isMastered: boolean;
    onClose: () => void;
    onToggleMastered: (checked: boolean) => void;
    onSelectNode: (id: string) => void;
}

export const DetailDrawer: React.FC<Props> = ({
                                                  isOpen, node, track, level, isMastered, onClose, onToggleMastered, onSelectNode
                                              }) => {
    if (!node) return null;

    const summary = level === 'fresher'
        ? node.fresher?.summary
        : level === 'intermediate'
            ? node.intermediate?.summary
            : node.senior?.summary;

    return (
        <aside className={`fixed top-0 right-0 z-40 h-full w-full sm:w-[460px] bg-slate-950/95 backdrop-blur-xl border-l border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-slate-900/70">
                <div>
                    <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30">
              {node.category || 'Overview'}
            </span>
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {level}
            </span>
                    </div>
                    <h2 className="text-lg font-bold text-white">{node.title}</h2>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {node.type === 'branch' && node.children ? (
                    <div className="space-y-2">
                        {node.children.map((ch) => (
                            <button
                                key={ch.id}
                                onClick={() => onSelectNode(ch.id)}
                                className="w-full text-left p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex justify-between items-center"
                            >
                                <div>
                                    <div className="text-xs font-bold text-white">{ch.title}</div>
                                    <div className="text-[10px] text-slate-400">{ch.subtitle}</div>
                                </div>
                                <span className="text-sky-400 text-xs font-semibold">Open →</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <>
                        {node.def && (
                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                                <div className="text-[10px] font-bold uppercase text-sky-400 mb-1.5">Definition</div>
                                <p className="text-sm text-slate-100 leading-relaxed">{node.def}</p>
                            </div>
                        )}
                        {node.fresher?.analogy && (
                            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                                <div className="text-[10px] font-bold uppercase text-emerald-400 mb-1">Daily-Life Analogy</div>
                                <p className="text-xs text-slate-200 leading-relaxed">{node.fresher.analogy}</p>
                            </div>
                        )}
                        {summary && (
                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                                <div className="text-[10px] font-bold uppercase text-sky-400 mb-1.5">Explanation</div>
                                <p className="text-sm text-slate-200 leading-relaxed">{summary}</p>
                            </div>
                        )}
                        {node.code && (
                            <div className="rounded-xl bg-[#0B1120] border border-slate-800 overflow-hidden">
                                <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-300">
                                    {node.code.label}
                                </div>
                                <pre className="p-3 text-[11px] font-mono text-sky-200 overflow-x-auto">
                  <code>{node.code.content}</code>
                </pre>
                            </div>
                        )}
                        {node.versionNote && (
                            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-100">
                                <strong>2211 Note:</strong> {node.versionNote}
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between">
                {node.type === 'leaf' && (
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isMastered}
                            onChange={(e) => onToggleMastered(e.target.checked)}
                            className="w-4 h-4 rounded text-emerald-500"
                        />
                        <span className="text-xs font-semibold text-slate-300">Mark as Mastered</span>
                    </label>
                )}
                {track === 'hybris' && node.docUrl && (
                    <a
                        href={node.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A6ED1]/20 text-sky-300 border border-sky-500/30 text-xs font-semibold"
                    >
                        <span>Official 2211 Docs</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                )}
            </div>
        </aside>
    );
};