import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VocabCard } from "../types";
import { Volume2, Clipboard, ClipboardCheck, Newspaper, Quote, Sparkles, Code } from "lucide-react";

interface VocabResultProps {
  card: VocabCard | null;
  isLoading: boolean;
}

export default function VocabResult({ card, isLoading }: VocabResultProps) {
  const [activeTab, setActiveTab] = useState<"visual" | "raw">("visual");
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  if (isLoading) {
    return (
      <div className="bg-academic-cream border border-stone-200 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-stone-200 border-t-amber-700 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-xs text-stone-500 font-serif italic">
            Agent
          </div>
        </div>
        <p className="font-serif text-stone-600 italic">Synthesizing authoritative educational output card...</p>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="bg-academic-cream border border-dash border-stone-300 rounded-xl p-8 text-center min-h-[350px] flex flex-col items-center justify-center">
        <Sparkles className="w-8 h-8 text-stone-300 mb-3" />
        <h3 className="font-serif text-lg text-stone-800 font-medium">Ready for Vocabulary Agent Workflow</h3>
        <p className="font-sans text-xs text-stone-500 max-w-sm mt-1">
          Submit an English word above to run the automated agent pipeline. The agent will compute phonetics, parts of speech, translations, and real news examples.
        </p>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(card.rawFormat);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const handleSpeak = (textToSpeak: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = "en-US";
      utterance.rate = 0.9; // Slightly slower for language learners
      
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden flex flex-col">
      {/* Tab Switcher Toolbar */}
      <div className="bg-stone-50 border-b border-stone-200 px-5 py-3 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("visual")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium font-sans flex items-center gap-1.5 transition-all ${
              activeTab === "visual"
                ? "bg-stone-800 text-white shadow-xs"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            Scholar Display Card
          </button>
          <button
            onClick={() => setActiveTab("raw")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium font-sans flex items-center gap-1.5 transition-all ${
              activeTab === "raw"
                ? "bg-stone-800 text-white shadow-xs"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            System Parsable Output
          </button>
        </div>

        <div>
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-white border border-stone-200 hover:border-stone-300 rounded-lg text-stone-700 text-xs font-medium font-sans flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            {copied ? (
              <>
                <ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <Clipboard className="w-3.5 h-3.5" />
                <span>Copy Raw Block</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="p-6 md:p-8 flex-1 bg-stone-50/20">
        <AnimatePresence mode="wait">
          {activeTab === "visual" ? (
            <motion.div
              key="visual-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {/* Word Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="font-serif font-bold text-3xl md:text-4xl text-stone-900 tracking-tight">
                      {card.word}
                    </h1>
                    <button
                      onClick={() => handleSpeak(card.word)}
                      className={`p-2 rounded-full border transition-all ${
                        speaking
                          ? "bg-amber-100 border-amber-300 text-amber-700 animate-pulse"
                          : "bg-stone-100 hover:bg-stone-200 border-stone-200 text-stone-600"
                      }`}
                      title="Pronounce word"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <span className="font-mono text-stone-500 text-sm">{card.phonetic}</span>
                    <span className="text-stone-300">•</span>
                    <span className="font-mono text-xs px-2.5 py-0.5 uppercase bg-amber-50 border border-amber-200/50 text-amber-700 rounded-full font-semibold">
                      {card.partOfSpeech}
                    </span>
                  </div>
                </div>

                <div className="bg-stone-50 px-4 py-3 rounded-xl border border-stone-100">
                  <div className="text-[10px] text-stone-400 font-sans tracking-wider uppercase">Definiton 中文释义</div>
                  <div className="font-serif font-semibold text-lg text-stone-800 mt-0.5">{card.meaning}</div>
                </div>
              </div>

              {/* Verified News Sentence Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-stone-500" />
                  <h4 className="font-sans font-semibold text-xs tracking-wider uppercase text-stone-500">
                    Authentic Example (Reuters/BBC Style)
                  </h4>
                </div>

                <div className="relative bg-white border border-stone-200 rounded-xl p-5 md:p-6 shadow-xs group">
                  <Quote className="absolute -top-3.5 -left-1 w-7 h-7 text-stone-100 -rotate-12 group-hover:text-amber-50/70 transition-colors" />
                  
                  <div className="space-y-4 relative z-10">
                    <p className="font-serif text-stone-800 text-md md:text-lg leading-relaxed italic pr-4">
                      {card.example}
                    </p>
                    
                    <div className="border-t border-stone-100 pt-3">
                      <p className="font-sans text-xs text-stone-400 tracking-wider uppercase font-medium mb-1">
                        Translation / 最佳翻译
                      </p>
                      <p className="font-sans text-sm text-stone-600 leading-relaxed font-normal">
                        {card.translation}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-mono text-stone-400 bg-stone-100 px-2 py-0.5 rounded-sm">
                        Source: Authentic News Stream (Reuters/BBC)
                      </span>
                      
                      <button
                        onClick={() => handleSpeak(card.example)}
                        className="text-xs text-stone-500 hover:text-amber-700 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Sentence</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="raw-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-amber-600 rounded-full animate-pulse"></div>
                  <span className="font-mono text-xs text-stone-500 uppercase tracking-wider">
                    Exact Parsable String Format
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full select-none">
                  Syntactically Optimized
                </span>
              </div>
              
              <div className="relative">
                <pre className="font-mono text-sm text-stone-800 bg-stone-900 text-stone-100 p-5 rounded-xl overflow-x-auto whitespace-pre-wrap leading-relaxed border border-stone-800 select-all shadow-inner">
                  {card.rawFormat}
                </pre>
                
                <button
                  onClick={handleCopy}
                  className="absolute top-4 right-4 p-2 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-md border border-stone-700 transition-colors cursor-pointer"
                  title="Copy formatted block"
                >
                  {copied ? <ClipboardCheck className="w-4 h-4 text-emerald-400" /> : <Clipboard className="w-4 h-4" />}
                </button>
              </div>

              <p className="text-xs text-stone-500 font-sans italic leading-relaxed">
                * Note: The structure above compiles with the precise system standards required: the fields are tagged, colon-separated, and concluded with a verify code index pointing to Reuters or BBC sources.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
