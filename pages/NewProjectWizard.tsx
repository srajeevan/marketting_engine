import React, { useState, useRef, useEffect } from 'react';
import { extractProductIntel, generateStrategyFromDNA } from '../services/gemini';
import { db } from '../services/supabase';
import { Project } from '../types';

interface NewProjectWizardProps {
    onProjectCreated: (project: Project) => void;
    onCancel: () => void;
}

const NewProjectWizard: React.FC<NewProjectWizardProps> = ({ onProjectCreated, onCancel }) => {
    const [url, setUrl] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const logsEndRef = useRef<HTMLDivElement>(null);

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [logs]);

    const runInitialization = async () => {
        if (!url) return;
        setIsProcessing(true);
        setLogs([]);

        try {
            addLog(`Initializing Neural Link...`);
            addLog(`Targeting: ${url}`);

            const { brief } = await extractProductIntel(url);
            brief.url = url;
            addLog(`SUCCESS: DNA Extracted. Value Prop: "${brief.valueProp.substring(0, 40)}..."`);

            addLog(`Committing to Secure Storage...`);
            const newProject = await db.createProject(brief.name, url, brief);

            addLog(`System Active. Redirecting...`);
            setTimeout(() => {
                onProjectCreated(newProject);
            }, 1000);

        } catch (error: any) {
            addLog(`CRITICAL ERROR: ${error.message}`);
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background-dark text-white flex flex-col items-center justify-center relative overflow-hidden p-8">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

            <div className="max-w-2xl w-full z-10">
                <header className="mb-12 text-center">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter mb-4 text-white">
                        Initialize Node
                    </h1>
                    <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.2em]">
                        New Product Workspace Analysis
                    </p>
                </header>

                {!isProcessing ? (
                    <div className="bg-surface border border-border p-10 rounded-3xl shadow-2xl space-y-8 backdrop-blur-sm">
                        <div className="space-y-4">
                            <label className="text-xs font-black uppercase text-primary tracking-widest">Product URL</label>
                            <input
                                type="url"
                                placeholder="https://your-product.com"
                                className="w-full bg-background-dark border border-border p-6 rounded-2xl text-xl text-white placeholder-slate-600 focus:border-primary focus:ring-1 focus:ring-primary outline-none font-mono transition-all"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                                * Ensure the site is publicly accessible for intelligence gathering.
                            </p>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                onClick={onCancel}
                                className="flex-1 bg-white/5 text-slate-400 py-5 rounded-2xl text-sm font-black uppercase tracking-widest hover:text-white transition-all"
                            >
                                Abort
                            </button>
                            <button
                                onClick={runInitialization}
                                disabled={!url}
                                className="flex-[2] bg-primary text-background-dark py-5 rounded-2xl text-xl font-black uppercase italic tracking-widest hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,255,85,0.3)]"
                            >
                                Start Sequence
                            </button>
                        </div>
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
                    </div>
                )}
            </div>
        </div>
    );
};

export default NewProjectWizard;
