/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Sparkles, Image as ImageIcon, Newspaper, Monitor, Send, HelpCircle } from 'lucide-react';

interface BrandResult {
  prompt: string;
  image: string;
}

interface GenerationResponse {
  billboard: BrandResult;
  newspaper: BrandResult;
  socialPost: BrandResult;
}

export default function App() {
  const [productDescription, setProductDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GenerationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDescription.trim()) return;

    setIsGenerating(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/generate-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productDescription }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate');
      }

      const data = await response.json();
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Brand Builder</h1>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-500">
          <span className="flex items-center gap-1.5"><Monitor className="w-4 h-4" /> Billboard</span>
          <span className="flex items-center gap-1.5"><Newspaper className="w-4 h-4" /> Print</span>
          <span className="flex items-center gap-1.5"><ImageIcon className="w-4 h-4" /> Social</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Intro Section */}
        <section className="mb-12 text-center max-w-2xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold mb-4 text-gray-900 leading-tight"
            id="main-title"
          >
            Imagine your product <span className="text-orange-600">everywhere</span>.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-600 text-lg"
          >
            Describe your product once, and our AI will visualize it across different mediums with total consistency.
          </motion.p>
        </section>

        {/* Input Form */}
        <section className="mb-16">
          <form onSubmit={handleGenerate} className="max-w-3xl mx-auto relative group" id="generator-form">
            <div className="relative overflow-hidden rounded-2xl shadow-xl shadow-gray-200/50 bg-white border border-gray-100 transition-all focus-within:ring-4 focus-within:ring-orange-100">
              <textarea
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="e.g. A sleek obsidian water bottle with a geometric laser-etched pattern..."
                className="w-full min-h-[120px] p-6 text-lg bg-transparent border-none focus:ring-0 resize-none placeholder:text-gray-400"
                disabled={isGenerating}
              />
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <HelpCircle className="w-4 h-4" />
                  <span>Consistency is maintained by building on your core description.</span>
                </div>
                <button
                  type="submit"
                  disabled={isGenerating || !productDescription.trim()}
                  className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-full font-bold transition-all flex items-center gap-2 group-active:scale-95"
                  id="generate-button"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Visualizing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Generate Brand
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-center font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
          {/* Billboard */}
          <MediumCard 
            title="City Billboard" 
            icon={<Monitor className="w-5 h-5" />} 
            aspectRatio="aspect-video"
            result={results?.billboard}
            loading={isGenerating}
            delay={0}
          />
          
          {/* Newspaper */}
          <MediumCard 
            title="Full-Page Ad" 
            icon={<Newspaper className="w-5 h-5" />} 
            aspectRatio="aspect-[3/4]"
            result={results?.newspaper}
            loading={isGenerating}
            delay={0.1}
          />

          {/* Social Media */}
          <MediumCard 
            title="Social Post" 
            icon={<ImageIcon className="w-5 h-5" />} 
            aspectRatio="aspect-square"
            result={results?.socialPost}
            loading={isGenerating}
            delay={0.2}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-24 p-8 border-t border-gray-200 text-center text-gray-500 text-sm">
        <p>&copy; 2024 Brand Builder AI. Powered by Nano-Banana.</p>
      </footer>
    </div>
  );
}

interface MediumCardProps {
  title: string;
  icon: React.ReactNode;
  aspectRatio: string;
  result?: BrandResult;
  loading: boolean;
  delay: number;
}

function MediumCard({ title, icon, aspectRatio, result, loading, delay }: MediumCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col h-full"
    >
      <div className="flex items-center gap-3 mb-4 px-2">
        <div className="p-2 bg-orange-50 rounded-xl text-orange-600">
          {icon}
        </div>
        <h3 className="font-bold text-gray-900">{title}</h3>
      </div>

      <div className={`w-full ${aspectRatio} rounded-2xl overflow-hidden bg-gray-100 relative group`}>
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-xs font-mono uppercase tracking-widest animate-pulse">Processing</span>
          </div>
        ) : result?.image ? (
          <motion.img 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            src={result.image} 
            alt={title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-200 rounded-2xl m-2">
            <ImageIcon className="w-12 h-12 mb-2" />
            <span className="text-xs font-medium uppercase">No image generated</span>
          </div>
        )}

        {result?.prompt && (
          <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end text-white overflow-hidden backdrop-blur-sm">
            <p className="text-xs font-mono uppercase text-orange-400 mb-2 font-bold tracking-widest">Prompt</p>
            <p className="text-sm line-clamp-4 leading-relaxed font-light">{result.prompt}</p>
          </div>
        )}
      </div>
      
      {result && (
        <div className="mt-4 px-2">
          <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
            {result.prompt}
          </p>
        </div>
      )}
    </motion.div>
  );
}
