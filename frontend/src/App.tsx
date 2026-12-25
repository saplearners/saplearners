import React, { useEffect, useMemo, useState } from 'react';
import { Layers, Minus, Network, Plus } from 'lucide-react';
import type {ExperienceLevel, MindMapDataset, Track} from './types/mindmap';
import { fetchMastery, fetchMindMap, updateMastery } from './services/api';
import { buildLayout, makeCurve } from './utils/layout';
import { DetailDrawer } from './components/DetailsDrawer';

export function App() {
  const [track, setTrack] = useState<Track>('hybris');
  const [level, setLevel] = useState<ExperienceLevel>('fresher');
  const [dataset, setDataset] = useState<MindMapDataset | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [scale, setScale] = useState(0.65);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const trackKey = track === 'hybris' ? 'hybris_2211' : (level === 'fresher' ? 'sd_beg' : 'sd_exp');

  useEffect(() => {
    fetchMindMap(track, level)
        .then((data) => {
          setDataset(data);
          setExpanded(new Set(data.branches.map((b) => b.id)));
          setSelectedId(data.root.id);
        })
        .catch((err) => console.error('Failed to load mind map:', err));

    fetchMastery(trackKey)
        .then((ids) => setMastered(new Set(ids)))
        .catch(() => setMastered(new Set()));
  }, [track, level, trackKey]);

  const { nodeMap, totalLearnable } = useMemo(
      () => (dataset ? buildLayout(dataset) : { nodeMap: {}, totalLearnable: 0 }),
      [dataset]
  );

  const handleToggleMastered = async (checked: boolean) => {
    if (!selectedId) return;
    const updated = await updateMastery(trackKey, selectedId, checked);
    setMastered(new Set(updated));
  };

  if (!dataset) {
    return (
        <div className="h-screen bg-[#070C17] text-white flex items-center justify-center">
          Loading mind map from http://localhost:8080...
        </div>
    );
  }

  const root = nodeMap[dataset.root.id];
  const selectedNode = selectedId ? nodeMap[selectedId] : null;
  const pct = totalLearnable ? Math.round((mastered.size / totalLearnable) * 100) : 0;

  return (
      <div className="h-screen w-screen flex flex-col bg-[#070C17] text-slate-100 overflow-hidden">
        <header className="z-30 flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-700">
            <button
                onClick={() => setTrack('hybris')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${track === 'hybris' ? 'bg-[#0A6ED1] text-white' : 'text-slate-400'}`}
            >
              <Layers className="w-3.5 h-3.5" /> SAP Hybris
            </button>
            <button
                onClick={() => setTrack('sysdesign')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${track === 'sysdesign' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
            >
              <Network className="w-3.5 h-3.5" /> System Design
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700">
            {(['fresher', 'intermediate', 'senior'] as ExperienceLevel[]).map((lvl) => (
                <button
                    key={lvl}
                    onClick={() => setLevel(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${level === lvl ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
                >
                  {lvl}
                </button>
            ))}
          </div>

          <div className="hidden md:flex flex-col w-32">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Mastery</span>
              <span className="text-sky-400">{mastered.size} / {totalLearnable}</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#0A6ED1] to-emerald-400" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </header>

        <main className="relative flex-1 overflow-hidden">
          <div
              className="absolute top-0 left-0 origin-top-left"
              style={{ width: 2400, height: 1500, transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 2400 1500">
              {dataset.branches.map((branch) => {
                const b = nodeMap[branch.id];
                return (
                    <g key={branch.id}>
                      <path d={makeCurve(root.x, root.y, b.x, b.y)} fill="none" stroke={branch.accent} strokeWidth={2} strokeOpacity={0.55} />
                      {expanded.has(branch.id) && branch.children.map((ch) => {
                        const c = nodeMap[ch.id];
                        return (
                            <path
                                key={ch.id}
                                d={makeCurve(b.x, b.y, c.x, c.y)}
                                fill="none"
                                stroke={branch.accent}
                                strokeWidth={selectedId === c.id ? 2.8 : 2}
                                strokeOpacity={selectedId === c.id ? 0.95 : 0.35}
                            />
                        );
                      })}
                    </g>
                );
              })}
            </svg>

            <button
                onClick={() => { setSelectedId(root.id); setDrawerOpen(true); }}
                style={{ left: root.x, top: root.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 px-6 py-4 rounded-2xl bg-gradient-to-br from-[#0A6ED1] to-indigo-700 border border-sky-300/60 text-white shadow-2xl min-w-[230px]"
            >
              <div className="text-[10px] uppercase text-sky-200">{root.category}</div>
              <div className="text-lg font-extrabold">{root.title}</div>
              <div className="text-xs font-mono text-sky-100">{root.subtitle}</div>
            </button>

            {dataset.branches.map((branch) => {
              const b = nodeMap[branch.id];
              const isExp = expanded.has(branch.id);
              return (
                  <React.Fragment key={branch.id}>
                    <div
                        style={{ left: b.x, top: b.y, borderColor: `${branch.accent}99` }}
                        onClick={() => { setSelectedId(b.id); setDrawerOpen(true); }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 px-4 py-3 rounded-2xl bg-slate-900 border min-w-[220px] shadow-xl cursor-pointer flex justify-between items-center"
                    >
                      <div>
                        <div className="text-sm font-bold text-white">{b.title}</div>
                        <div className="text-[11px] text-slate-400">{b.subtitle}</div>
                      </div>
                      <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const next = new Set(expanded);
                            if (isExp) next.delete(branch.id);
                            else next.add(branch.id);
                            setExpanded(next);
                          }}
                          className="w-6 h-6 rounded-full bg-slate-800 border border-slate-600 text-xs font-bold"
                      >
                        {isExp ? '−' : '+'}
                      </button>
                    </div>

                    {isExp && branch.children.map((ch) => {
                      const c = nodeMap[ch.id];
                      const done = mastered.has(c.id);
                      return (
                          <button
                              key={ch.id}
                              style={{ left: c.x, top: c.y }}
                              onClick={() => { setSelectedId(c.id); setDrawerOpen(true); }}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-slate-900 border w-[215px] text-left flex justify-between items-start ${selectedId === c.id ? 'border-sky-400 ring-2 ring-sky-400/50' : 'border-slate-700'}`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-100 truncate">{c.title}</div>
                              <div className="text-[10px] text-slate-400 truncate">{c.subtitle}</div>
                            </div>
                            {done && <span className="text-emerald-400 text-xs font-bold">✓</span>}
                          </button>
                      );
                    })}
                  </React.Fragment>
              );
            })}
          </div>

          <div className="fixed bottom-4 left-4 z-20 flex items-center gap-1 bg-slate-900 p-1.5 rounded-2xl border border-slate-700">
            <button onClick={() => setScale((s) => Math.min(1.6, s + 0.1))} className="p-2 hover:bg-slate-800 rounded-xl"><Plus className="w-4 h-4" /></button>
            <span className="text-[11px] font-mono px-1">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale((s) => Math.max(0.3, s - 0.1))} className="p-2 hover:bg-slate-800 rounded-xl"><Minus className="w-4 h-4" /></button>
            <button onClick={() => setPan({ x: 0, y: 0 })} className="px-2 py-1 text-xs hover:bg-slate-800 rounded-xl">Reset</button>
          </div>
        </main>

        <DetailDrawer
            isOpen={drawerOpen}
            node={selectedNode}
            track={track}
            level={level}
            isMastered={selectedId ? mastered.has(selectedId) : false}
            onClose={() => setDrawerOpen(false)}
            onToggleMastered={handleToggleMastered}
            onSelectNode={(id) => { setSelectedId(id); setDrawerOpen(true); }}
        />
      </div>
  );
}

export default App;