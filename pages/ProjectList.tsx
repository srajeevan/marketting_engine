import React, { useState, useEffect } from 'react';
import { db } from '../services/supabase';
import { Project } from '../types';

interface ProjectListProps {
    onSelectProject: (project: Project) => void;
    onCreateNew: () => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ onSelectProject, onCreateNew }) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const data = await db.getProjects();
            setProjects(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background-dark text-white p-8 relative overflow-hidden flex flex-col items-center">
            {/* Background Matrix Effect */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

            <div className="max-w-4xl w-full z-10 space-y-12">
                <header className="text-center space-y-4 pt-20">
                    <div className="inline-flex items-center gap-3 bg-white/5 px-6 py-2 rounded-full border border-white/10 mb-6">
                        <div className="size-2 bg-primary rounded-full animate-pulse"></div>
                        <span className="text-xs font-mono uppercase tracking-widest text-primary">System Online</span>
                    </div>
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter">Command Center</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-sm">Select Active Neural Node</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* New Project Card */}
                    <button
                        onClick={onCreateNew}
                        className="group relative h-64 bg-primary/10 border-2 border-dashed border-primary/30 rounded-2xl flex flex-col items-center justify-center gap-4 hover:bg-primary/20 hover:border-primary/50 transition-all hover:scale-[1.02]"
                    >
                        <div className="size-16 rounded-full bg-primary text-background-dark flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-3xl font-bold">add</span>
                        </div>
                        <p className="text-primary font-black uppercase tracking-widest text-sm">Initialize Node</p>
                    </button>

                    {/* Existing Projects */}
                    {projects.map(p => (
                        <button
                            key={p.id}
                            onClick={() => onSelectProject(p)}
                            className="group relative h-64 bg-surface border border-border rounded-2xl p-8 flex flex-col justify-between text-left hover:border-primary/50 transition-all hover:scale-[1.02] hover:shadow-2xl"
                        >
                            <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="size-10 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center group-hover:bg-primary group-hover:text-background-dark transition-colors">
                                        <span className="material-symbols-outlined">dns</span>
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-500 bg-background-dark px-2 py-1 rounded border border-white/5">
                                        {new Date(p.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-black italic uppercase text-white group-hover:text-primary transition-colors truncate">{p.name}</h3>
                                    <p className="text-slate-500 text-xs truncate mt-1">{p.url}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">
                                <span>Access Terminal</span>
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProjectList;
