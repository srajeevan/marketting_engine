import React, { useState, useEffect, useRef } from 'react';
import { extractProductIntel, generateStrategyFromDNA, generateCampaignSchedule } from '../services/gemini';
import { db } from '../services/supabase';
import { ProductBrief, ContentPillar, ScheduledPost } from '../types';

interface AutoOnboardingProps {
    setBrief: (brief: ProductBrief) => void;
    setPillars: (pillars: ContentPillar[]) => void;
    addPosts: (posts: ScheduledPost[]) => void;
    onComplete: () => void;
}

const AutoOnboarding: React.FC<AutoOnboardingProps> = ({ setBrief, setPillars, addPosts, onComplete }) => {
    const [url, setUrl] = useState('');
    const [duration, setDuration] = useState<7 | 14 | 30>(30);
    const [isProcessing, setIsProcessing] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const logsEndRef = useRef<HTMLDivElement>(null);

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [logs]);

    const runAutomation = async () => {
        if (!url) return;
        setIsProcessing(true);
        setLogs([]);

        try {
            // Step 1: Intel Extraction
            addLog(`Initializing Gemini Neural Link...`);
            addLog(`Target: ${url}`);

            const { brief: extractedBrief } = await extractProductIntel(url);

            // Ensure URL is preserved
            extractedBrief.url = url;

            setBrief(extractedBrief);
            saveBrief(extractedBrief);
            addLog(`SUCCESS: DNA Extracted. Value Prop: "${extractedBrief.valueProp.substring(0, 50)}..."`);

            // Step 2: Strategy
            addLog(`Designing Strategic Pillars...`);
            const pillars = await generateStrategyFromDNA(extractedBrief);
            setPillars(pillars);
            localStorage.setItem('pme_pillars', JSON.stringify(pillars));
            addLog(`SUCCESS: ${pillars.length} Pillars active.`);

            // Step 4: Campaign Generation
            addLog(`Generating ${duration}-Day Content Matrix...`);
            const posts = await generateCampaignSchedule(extractedBrief, pillars, duration);
            addLog(`SUCCESS: Created ${posts.length} scheduled posts.`);

            // Step 5: Commit
            addLog(`Committing to Database...`);

            // Hand off to App.tsx to handle saving and state update
            addPosts(posts);

            addLog(`SYSTEM READY. Redirecting...`);

            setTimeout(() => {
                onComplete();
            }, 2000);

        } catch (error: any) {
            addLog(`CRITICAL ERROR: ${error.message}`);
            setIsProcessing(false);
        }
    };

    const saveBrief = (brief: ProductBrief) => {
        localStorage.setItem('pme_brief', JSON.stringify(brief));
        // Also save to DB - skipped for now as we need project ID
        // db.saveBrief(brief, 'temp_id').catch(e => console.error("Failed to sync brief", e));
    };

    return (
        <div className="min-h-screen bg-background-dark text-white p-8 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Matrix Effect */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

            <div className="max-w-2xl w-full relative z-10">
                <header className="mb-12 text-center">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter mb-4">
                        <span className="text-primary">Auto</span>_Onboarding
                    </h1>
                    <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.2em]">
                        Zero-Touch Campaign Initialization Protocol
                    </p>
                </header>

                {!isProcessing ? (
                    <div className="bg-surface border border-border p-8 rounded-2xl shadow-2xl space-y-8 backdrop-blur-sm">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-primary tracking-widest">Target URL</label>
                            <input
                                type="url"
                                placeholder="https://your-product.com"
                                className="w-full bg-background-dark border border-border p-4 rounded-xl text-lg text-white placeholder-slate-600 focus:border-primary focus:ring-1 focus:ring-primary outline-none font-mono"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-primary tracking-widest">Campaign Duration</label>
                            <div className="grid grid-cols-3 gap-4">
                                {[7, 14, 30].map(d => (
                                    <button
                                        key={d}
                                        onClick={() => setDuration(d as any)}
                                        className={`py-4 rounded-xl font-black uppercase text-sm border 
                       ${duration === d
                                                ? 'bg-primary text-background-dark border-primary'
                                                : 'bg-background-dark text-slate-500 border-border hover:border-white/20'}`}
                                    >
                                        {d} Days
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={runAutomation}
                            disabled={!url}
                            className="w-full bg-primary text-background-dark py-5 rounded-xl text-xl font-black uppercase italic tracking-widest hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,85,0.3)]"
                        >
                            Initialize Node
                        </button>
                    </div>
                ) : (
                    <div className="bg-background-dark border border-primary/30 p-8 rounded-2xl shadow-2xl font-mono text-sm h-[400px] overflow-hidden flex flex-col relative">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan"></div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                            {logs.map((log, i) => (
                                <div key={i} className={`${log.includes('ERROR') ? 'text-red-500' : log.includes('SUCCESS') ? 'text-primary' : 'text-slate-400'}`}>
                                    {log}
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </div>
                        {logs.length > 0 && !logs[logs.length - 1].includes('Redirecting') && (
                            <div className="mt-4 pt-4 border-t border-primary/20 text-primary animate-pulse">
                                _ PROCESSING STATUS: ACTIVE
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AutoOnboarding;
