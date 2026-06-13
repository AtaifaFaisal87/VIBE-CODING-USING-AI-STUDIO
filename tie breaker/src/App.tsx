import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  Plus, 
  Minus, 
  Table as TableIcon, 
  Zap, 
  Loader2,
  ArrowRight,
  RefreshCw,
  Trophy
} from 'lucide-react';
import { cn } from './lib/utils';
import { TiebreakResult } from './types';

export default function App() {
  const [dilemma, setDilemma] = useState('');
  const [result, setResult] = useState<TiebreakResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTiebreak = async (e: FormEvent) => {
    e.preventDefault();
    if (!dilemma.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/tiebreak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dilemma }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get analysis');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setDilemma('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e5e5e7] font-sans selection:bg-[#c5a267] selection:text-[#0a0a0b]">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.05]" 
           style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
          <div className="space-y-0.5">
            <h1 className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#c5a267]/50 animate-pulse" />
              The Tiebreaker // Decision Engine
            </h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-white/40 hover:text-[#c5a267] transition-all duration-300 px-4 py-2 border border-white/10 rounded-full hover:border-[#c5a267]/40"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Engine
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 pt-40 pb-32 relative z-10">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="input-form"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-3xl mx-auto space-y-12"
            >
              <div className="space-y-6 text-center">
                <h2 className="text-5xl md:text-7xl font-serif italic text-white tracking-tight leading-tight">
                  Solve the <span className="text-white/40">Imperfect</span> Decision
                </h2>
                <p className="text-lg text-white/50 max-w-xl mx-auto font-light leading-relaxed">
                  Computational analysis for high-stakes dilemmas. Input your variables to begin the synthesis.
                </p>
              </div>

              <form onSubmit={handleTiebreak} className="space-y-8">
                <div className="relative">
                  <textarea
                    value={dilemma}
                    onChange={(e) => setDilemma(e.target.value)}
                    placeholder="e.g. Relocating for Senior PM Role: San Francisco vs. London"
                    className="w-full h-56 p-10 bg-white/[0.02] border border-white/10 rounded-2xl focus:outline-none focus:border-[#c5a267]/50 transition-all resize-none text-xl font-serif italic text-white/90 placeholder:text-white/10"
                  />
                </div>

                <div className="flex justify-center">
                  <button
                    type="submit"
                    disabled={loading || !dilemma.trim()}
                    className={cn(
                      "group relative px-12 py-5 rounded-full font-serif italic text-lg tracking-wide transition-all duration-500 overflow-hidden",
                      loading || !dilemma.trim() 
                        ? "bg-white/5 text-white/20 cursor-not-allowed opacity-50" 
                        : "bg-[#c5a267] text-[#0a0a0b] hover:shadow-[0_0_60px_rgba(197,162,103,0.3)] hover:-translate-y-1"
                    )}
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Synthesizing...
                        </>
                      ) : (
                        <>
                          Launch Engine
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </form>

              {error && (
                <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center text-sm font-mono tracking-tighter">
                  SYSTEM_ERROR: {error}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="analysis-result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-12 gap-12"
            >
              <header className="col-span-12 mb-8 border-b border-white/10 pb-10 flex justify-between items-end">
                <div className="space-y-3 max-w-3xl">
                  <h3 className="text-xs uppercase tracking-[0.4em] text-white/30 font-bold">Analysis Record</h3>
                  <h2 className="text-5xl font-serif italic text-white leading-tight">
                    {result.title}
                  </h2>
                </div>
                <div className="text-right hidden md:block">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-2 font-bold">Synthesis Engine</div>
                  <div className="text-2xl font-serif italic text-[#c5a267]">v3.0.1 ALPHA</div>
                </div>
              </header>

              <div className="col-span-12 mb-8">
                <p className="text-2xl font-serif italic text-white/60 leading-relaxed border-l-2 border-[#c5a267]/30 pl-8">
                  "{result.summary}"
                </p>
              </div>

              <div className="col-span-12 lg:col-span-4 space-y-8">
                {result.sections.filter(s => s.type === 'pro-con').map((section, idx) => (
                  <section key={idx} className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-8 h-full">
                    <h4 className="font-serif italic text-2xl text-[#c5a267]">The Balance Sheet</h4>
                    
                    <div className="space-y-8">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#4ade80]/60 font-bold block mb-4">Primary Gains</span>
                        <ul className="space-y-4">
                          {section.content.pros.map((p: string, i: number) => (
                            <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-white/70">
                              <span className="text-[#4ade80] font-mono">/</span> {p}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-8 border-t border-white/5">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#f87171]/60 font-bold block mb-4">Critical Risks</span>
                        <ul className="space-y-4">
                          {section.content.cons.map((c: string, i: number) => (
                            <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-white/70">
                              <span className="text-[#f87171] font-mono">/</span> {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                ))}
              </div>

              <div className="col-span-12 lg:col-span-8 space-y-12">
                {result.sections.filter(s => s.type === 'table').map((section, idx) => (
                  <section key={idx} className="space-y-6">
                    <h4 className="text-[11px] uppercase tracking-[0.3em] text-white/30 font-bold">Comparative Metrics</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/20 text-[10px] uppercase tracking-[0.3em] text-white/50">
                            {section.content.headers.map((h: string, i: number) => (
                              <th key={i} className="pb-4 font-bold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="text-sm">
                          {section.content.rows.map((row: string[], i: number) => (
                            <tr key={i} className="border-b border-white/5 group hover:bg-white/[0.02] transition-colors">
                              {row.map((cell: string, j: number) => (
                                <td key={j} className={cn(
                                  "py-5 font-light",
                                  j === 0 ? "font-serif italic text-lg text-white" : "font-mono text-white/60"
                                )}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}

                {result.sections.filter(s => s.type === 'swot').map((section, idx) => (
                  <section key={idx} className="grid grid-cols-2 gap-4">
                    {Object.entries(section.content).map(([key, val]: [string, any], i: number) => (
                      <div key={key} className="p-6 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/10 transition-colors group">
                        <h4 className="text-[9px] uppercase tracking-[0.3em] text-[#c5a267] mb-3 font-bold group-hover:text-white transition-colors">{key}</h4>
                        <ul className="space-y-2">
                          {(Array.isArray(val) ? val : [val]).map((item: any, j: number) => (
                            <li key={j} className="text-xs text-white/50 leading-relaxed font-light">{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>
                ))}

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-12 bg-white/[0.03] border border-white/10 p-10 rounded-3xl relative overflow-hidden group hover:border-[#c5a267]/30 transition-all duration-500"
                >
                  <div className="absolute top-0 right-0 p-12 opacity-5 transform translate-x-6 -translate-y-6 rotate-12 group-hover:rotate-0 transition-all duration-700">
                    <Trophy className="w-64 h-64 text-[#c5a267]" />
                  </div>
                  
                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-[#c5a267] font-bold">
                      <Zap className="w-4 h-4 fill-current" />
                      Executive Verdict
                    </div>
                    <p className="text-3xl md:text-5xl font-serif italic text-white leading-tight tracking-tight max-w-4xl">
                      "{result.recommendation}"
                    </p>
                  </div>
                </motion.div>
              </div>

              <footer className="col-span-12 mt-20 pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex gap-8">
                  <div className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c5a267]"></span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">AI Synthesis Complete</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Real-time Verified</span>
                  </div>
                </div>
                <div className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-bold">System Ref: 02-99-AX</div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
