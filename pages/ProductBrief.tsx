
import React, { useState, useEffect } from 'react';
import { extractProductIntel, generateStrategyPillars } from '../services/gemini';
import { ProductBrief, ContentPillar } from '../types';

interface BriefProps {
  brief: ProductBrief;
  setBrief: (b: ProductBrief) => void;
  setPillars: (p: ContentPillar[]) => void;
}

interface Citation {
  web?: {
    uri: string;
    title: string;
  };
}

const ProductBriefPage: React.FC<BriefProps> = ({ brief, setBrief, setPillars }) => {
  const [isScraping, setIsScraping] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [sourceInput, setSourceInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  
  // Local state for editing to avoid immediate global sync during typing
  const [localBrief, setLocalBrief] = useState<ProductBrief>(brief);

  useEffect(() => {
    if (brief?.url && !sourceInput) {
      setSourceInput(brief.url);
    }
    setLocalBrief(brief);
  }, [brief]);

  const handleRefreshIntel = async () => {
    if (!sourceInput || sourceInput.trim().length < 5) {
      setError("Input too short. Provide a URL or a descriptive product paragraph.");
      return;
    }
    
    setIsScraping(true);
    setError(null);
    setCitations([]);
    
    try {
      const result = await extractProductIntel(sourceInput);
      if (!result || !result.brief.name) throw new Error("Parsing failure.");
      
      setBrief(result.brief);
      setCitations(result.citations || []);
      
      const newPillars = await generateStrategyPillars(result.brief);
      if (newPillars && Array.isArray(newPillars)) {
        setPillars(newPillars);
      }
    } catch (err: any) {
      console.error("Marketing analysis failed:", err);
      setError(err.message || "Failed to analyze product. Check your API key and input.");
    } finally {
      setIsScraping(false);
    }
  };

  const saveEdits = () => {
    setBrief(localBrief);
    setIsEditing(false);
  };

  const name = localBrief?.name || "Ready to Extract";
  const valueProp = localBrief?.valueProp || "Context pending... Paste data and click Refresh Intel to begin.";
  const features = Array.isArray(localBrief?.features) ? localBrief.features : [];
  const personas = Array.isArray(localBrief?.personas) ? localBrief.personas : [];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar bg-background-dark">
      <header className="sticky top-0 z-20 bg-background-dark/80 backdrop-blur-md border-b border-border p-8 flex flex-wrap justify-between items-end gap-3">
        <div className="flex flex-col gap-2">
          <p className="text-white text-4xl font-black leading-tight tracking-tight italic uppercase">Product Intel</p>
          <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Brand Core & Identity Extraction</p>
        </div>
        <div className="flex gap-4">
           {isEditing ? (
             <button 
                onClick={saveEdits}
                className="flex items-center justify-center rounded-lg h-12 px-6 bg-white text-background-dark text-sm font-black uppercase tracking-widest hover:bg-primary transition-all active:scale-95"
              >
                SAVE DNA
              </button>
           ) : (
             <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center justify-center rounded-lg h-12 px-6 border border-border text-white text-sm font-black uppercase tracking-widest hover:border-primary transition-all active:scale-95"
              >
                EDIT DNA
              </button>
           )}
           <button 
            onClick={handleRefreshIntel}
            disabled={isScraping}
            className="flex min-w-[200px] cursor-pointer items-center justify-center rounded-lg h-12 px-6 bg-primary text-background-dark text-sm font-black uppercase tracking-widest hover:glow-primary transition-all active:scale-95 disabled:opacity-50"
          >
            {isScraping ? (
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined animate-spin">refresh</span> ANALYZING...
              </span>
            ) : 'REFRESH INTEL'}
          </button>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Input Column */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-primary rounded-full"></span>
            <h2 className="text-white text-xl font-bold uppercase italic">Input Stream</h2>
          </div>
          
          <div className="bg-surface border border-border rounded-2xl p-6 shadow-2xl relative">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary animate-pulse"></span>
              <span className="text-[8px] font-mono text-primary uppercase">Listening...</span>
            </div>
            <label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-3 block">Source Content or URL</label>
            <textarea 
              className="w-full bg-background-dark border border-border rounded-xl p-5 text-sm text-white focus:border-primary/50 focus:ring-1 focus:ring-primary/20 outline-none h-64 resize-none transition-all font-mono custom-scrollbar"
              value={sourceInput}
              placeholder="Paste landing page copy, a README file, or just a URL."
              onChange={(e) => setSourceInput(e.target.value)}
            />
            {error && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-red-500">warning</span>
                <p className="text-red-500 text-xs font-bold uppercase">{error}</p>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-4 leading-relaxed italic">
              * The engine verifies your claims against the live web via Google Search.
            </p>
          </div>
        </section>

        {/* Output Column */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-primary rounded-full"></span>
            <h2 className="text-white text-xl font-bold uppercase italic">Extracted DNA</h2>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-8 relative flex flex-col gap-10 overflow-hidden shadow-2xl group">
            <div className="absolute top-0 right-0 p-4">
              <span className="text-[8px] font-mono text-white/10 uppercase tracking-[0.5em]">System.Extraction.Node_01</span>
            </div>

            {/* Core Identity */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-xl">identity_platform</span>
                <h3 className="text-xs font-black uppercase tracking-widest">Brand Pivot</h3>
              </div>
              <div className="bg-background-dark/50 p-5 rounded-xl border border-white/5 space-y-3">
                {isEditing ? (
                  <>
                    <input 
                      className="w-full bg-surface border border-border rounded p-2 text-white font-black text-xl italic uppercase"
                      value={name}
                      onChange={(e) => setLocalBrief({...localBrief, name: e.target.value})}
                    />
                    <textarea 
                      className="w-full bg-surface border border-border rounded p-2 text-sm text-slate-400 h-24"
                      value={valueProp}
                      onChange={(e) => setLocalBrief({...localBrief, valueProp: e.target.value})}
                    />
                  </>
                ) : (
                  <>
                    <p className="text-white font-black text-2xl tracking-tighter mb-2 italic uppercase">{name}</p>
                    <p className="text-sm text-slate-400 leading-relaxed">{valueProp}</p>
                  </>
                )}
              </div>
            </div>

            {/* Features and Persona */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined text-xl">integration_instructions</span>
                  <h3 className="text-xs font-black uppercase tracking-widest">Killer Features</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isEditing ? (
                    <textarea 
                      className="w-full bg-background-dark border border-border rounded p-2 text-[10px] text-primary h-24"
                      placeholder="Comma separated features..."
                      value={features.join(', ')}
                      onChange={(e) => setLocalBrief({...localBrief, features: e.target.value.split(',').map(s => s.trim())})}
                    />
                  ) : (
                    features.length > 0 ? features.map((f, i) => (
                      <span key={i} className="px-3 py-1.5 bg-primary/5 border border-primary/20 text-primary text-[10px] font-bold uppercase rounded-lg">
                        {f}
                      </span>
                    )) : <p className="text-slate-600 text-[10px] font-bold uppercase">Awaiting Refresh...</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined text-xl">groups_3</span>
                  <h3 className="text-xs font-black uppercase tracking-widest">Target Avatars</h3>
                </div>
                <div className="space-y-2">
                  {isEditing ? (
                    <textarea 
                      className="w-full bg-background-dark border border-border rounded p-2 text-[10px] text-slate-300 h-24"
                      placeholder="Comma separated personas..."
                      value={personas.join(', ')}
                      onChange={(e) => setLocalBrief({...localBrief, personas: e.target.value.split(',').map(s => s.trim())})}
                    />
                  ) : (
                    personas.length > 0 ? personas.map((p, i) => (
                      <div key={i} className="p-2.5 bg-background-dark/30 border border-white/5 rounded-lg text-[10px] font-bold text-slate-300 flex items-center gap-2">
                        <div className="size-1 rounded-full bg-primary/40"></div>
                        {p}
                      </div>
                    )) : <p className="text-slate-600 text-[10px] font-bold uppercase">Awaiting Refresh...</p>
                  )}
                </div>
              </div>
            </div>

            {/* Citations */}
            {citations.length > 0 && (
              <div className="pt-6 border-t border-white/5">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  Verified Grounding Sources
                </p>
                <div className="flex flex-wrap gap-3">
                  {citations.map((c, i) => c.web && (
                    <a 
                      key={i} 
                      href={c.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[9px] font-mono text-primary/70 hover:text-primary transition-colors flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded"
                    >
                      <span className="material-symbols-outlined text-[10px]">link</span>
                      {c.web.title || new URL(c.web.uri).hostname}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductBriefPage;
