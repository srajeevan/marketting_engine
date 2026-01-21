
import React, { useState } from 'react';
import { ContentPillar, ProductBrief } from '../types';
import { generateStrategyFromDNA } from '../services/gemini';

interface StrategyProps {
  pillars: ContentPillar[];
  setPillars: (p: ContentPillar[]) => void;
  brief?: ProductBrief;
}

const Strategy: React.FC<StrategyProps> = ({ pillars, setPillars, brief }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const safePillars = Array.isArray(pillars) ? pillars : [];

  const togglePillar = (id: string) => {
    setPillars(safePillars.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const toggleAngle = (pillarId: string, angleId: string) => {
    setPillars(safePillars.map(p => {
      if (p.id === pillarId) {
        return {
          ...p,
          angles: Array.isArray(p.angles) ? p.angles.map(a => a.id === angleId ? { ...a, active: !a.active } : a) : []
        };
      }
      return p;
    }));
  };

  const handleGenerate = async () => {
    if (!brief) return;
    setIsGenerating(true);
    try {
      const newPillars = await generateStrategyFromDNA(brief);
      setPillars(newPillars);
    } catch (e) {
      console.error("Strategy generation failed", e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar bg-background-dark">
      <header className="sticky top-0 z-10 bg-background-dark/80 backdrop-blur-md border-b border-border p-8 flex flex-wrap justify-between items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-4xl font-black italic text-white tracking-tighter uppercase">Content Strategy</h1>
            <span className="text-[9px] px-2 py-0.5 rounded border border-primary/30 text-primary font-black uppercase tracking-widest bg-primary/5">
              Target: {brief?.name || 'GENERIC'}
            </span>
          </div>
          <p className="text-slate-500 max-w-xl text-sm uppercase tracking-tight font-medium">Fine-tune narrative nodes specifically for your product DNA.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white/5 border border-border px-6 py-4 rounded-xl flex flex-col items-center min-w-[120px]">
            <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Active Clusters</span>
            <span className="text-2xl font-black text-white">{safePillars.filter(p => p.active).length}</span>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 text-slate-400 rounded-lg text-xs font-bold hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest h-12"
          >
            <span className={`material-symbols-outlined text-[20px] ${isGenerating ? 'animate-spin' : ''}`}>refresh</span>
          </button>
          <a href="#composer" className="flex items-center gap-2 px-6 py-2 bg-primary text-background-dark rounded-lg text-xs font-black hover:glow-primary transition-all uppercase tracking-widest h-12">
            <span className="material-symbols-outlined text-[20px]">auto_awesome</span> Create Batch
          </a>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-tight italic">
            <span className="material-symbols-outlined text-primary">layers</span> Strategic Pillars
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="size-2 rounded-full bg-primary"></div>
              <span className="text-[9px] font-black text-slate-500 uppercase">Product Relevant</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safePillars.map((pillar) => (
            <div key={pillar.id} className={`bg-surface border rounded-2xl p-6 flex flex-col h-[500px] transition-all ${pillar.active ? 'border-primary shadow-lg shadow-primary/5' : 'border-border opacity-40'}`}>
              <div className="flex justify-between items-start mb-6">
                <div onClick={() => togglePillar(pillar.id)} className="cursor-pointer">
                  <h3 className="text-lg font-black text-white leading-tight uppercase italic">{pillar.name}</h3>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">{pillar.description}</p>
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-black ${pillar.active ? 'bg-primary/20 text-primary' : 'bg-slate-800 text-slate-500'}`}>
                  {pillar.active ? 'ACTIVE' : 'STBY'}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-3">
                {Array.isArray(pillar.angles) && pillar.angles.map((angle) => (
                  <div
                    key={angle.id}
                    onClick={() => toggleAngle(pillar.id, angle.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer group flex flex-col gap-3 ${angle.active ? 'bg-white/5 border-primary/30 hover:border-primary' : 'bg-white/5 border-white/5 hover:border-white/10 opacity-50'
                      }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <p className={`text-xs leading-snug font-medium ${angle.active ? 'text-white' : 'text-slate-500'}`}>"{angle.text}"</p>
                      <div className={`w-8 h-4 rounded-full relative shrink-0 transition-colors ${angle.active ? 'bg-primary' : 'bg-slate-700'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-background-dark rounded-full transition-all ${angle.active ? 'right-0.5' : 'left-0.5'}`}></div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(angle.tags) && angle.tags.map((t, idx) => (
                        <span key={idx} className="text-[8px] text-primary/60 font-mono uppercase font-bold">{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {safePillars.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border rounded-3xl opacity-60">
            <span className="material-symbols-outlined text-4xl text-slate-600 mb-4">lightbulb</span>
            <h3 className="text-xl font-bold text-slate-400 uppercase tracking-widest mb-2">No Strategy Defined</h3>
            <p className="text-slate-500 mb-6 text-sm">Generate AI pillars based on your product DNA to get started.</p>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !brief}
              className="bg-primary text-background-dark px-8 py-3 rounded-xl font-black uppercase tracking-widest hover:brightness-110 flex items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <span className="animate-spin material-symbols-outlined">refresh</span> Synthesizing...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">auto_awesome</span> Generate Pillars
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Strategy;
