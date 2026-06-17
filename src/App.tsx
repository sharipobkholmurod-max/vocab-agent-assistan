import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VocabCard, AgentStep } from "./types";
import AgentMonitor from "./components/AgentMonitor";
import VocabResult from "./components/VocabResult";
import HistorySidebar from "./components/HistorySidebar";
import { Sparkles, ArrowRight, BookOpen, AlertCircle, RefreshCw } from "lucide-react";

const SUGGESTIONS = ["Ubiquitous", "Serendipity", "Pragmatic", "Ineffable", "Anachronism", "Transient"];
const INITIAL_STEPS: AgentStep[] = [
  { id: "1", label: "Check Authenticity", status: "idle", description: "Verifying English word spelling in pipeline" },
  { id: "2", label: "Generate IPA Symbols", status: "idle", description: "Determining correct phonetics criteria" },
  { id: "3", label: "Establish Semantics", status: "idle", description: "Querying dictionary definitions" },
  { id: "4", label: "Anchor News Context", status: "idle", description: "Formulating realistic Reuters/BBC sentences" },
  { id: "5", label: "Perform Translation", status: "idle", description: "Translating news-style sentence to Chinese" },
  { id: "6", label: "Format output Card", status: "idle", description: "Structuring exact system-parsable block" },
];

export default function App() {
  const [history, setHistory] = useState<VocabCard[]>([]);
  const [currentCard, setCurrentCard] = useState<VocabCard | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isWorkflowActive, setIsWorkflowActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [steps, setSteps] = useState<AgentStep[]>(INITIAL_STEPS);

  useEffect(() => {
    const cached = localStorage.getItem("vocab_agent_history");
    if (cached) setHistory(JSON.parse(cached));
  }, []);

  const saveHistory = (newHistory: VocabCard[]) => {
    setHistory(newHistory);
    localStorage.setItem("vocab_agent_history", JSON.stringify(newHistory));
  };

  const executeAgentWorkflow = async (wordToProcess: string) => {
    if (!wordToProcess.trim()) return;
    setErrorMessage(null);
    setIsLoading(true);
    setIsWorkflowActive(true);
    
    setSteps(INITIAL_STEPS.map((s, idx) => ({ ...s, status: idx === 0 ? "running" : "idle" })));

    try {
      // PRODUCTION CONFIG: Using relative URL pathing for unified cluster routing
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: wordToProcess }),
      });
      const data = await res.json();
      if (!res.ok || !data.isValid) throw new Error("Analyzed word is not recognized by engine pipeline.");

      setSteps(INITIAL_STEPS.map(s => ({ ...s, status: "success" })));

      const newCard: VocabCard = {
        id: crypto.randomUUID(),
        word: data.word,
        phonetic: data.phonetic,
        partOfSpeech: data.meanings?.[0]?.partOfSpeech || data.partOfSpeech || "noun",
        meaning: data.meaning,
        example: data.example || "No example available.",
        translation: data.translation,
        rawFormat: `Word: ${data.word}\nMeaning: ${data.meaning}`,
        timestamp: Date.now(),
      };

      setCurrentCard(newCard);
      saveHistory([newCard, ...history.filter(i => i.word.toLowerCase() !== newCard.word.toLowerCase())]);
      setInputValue("");
    } catch (err: any) {
      setSteps(INITIAL_STEPS.map(s => ({ ...s, status: "failed" })));
      setErrorMessage(err.message || "Pipeline execution aborted.");
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsWorkflowActive(false), 1200);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeAgentWorkflow(inputValue);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-16">
      <header className="border-b border-stone-200 bg-white sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-stone-900 p-2.5 rounded-lg text-white shadow-md flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-amber-700 font-bold block">Vocabulary Learning Engine</span>
              <h1 className="font-serif font-black text-xl text-stone-800 leading-tight">AI Agent Vocabulary Assistant</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-stone-100 border border-stone-200 rounded-full px-3 py-1.5 text-xs font-mono text-stone-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Agent Core Cluster: Active
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-8 grid grid-cols-12 gap-8">
        <section className="col-span-4 h-fit">
          <HistorySidebar 
            history={history} 
            selectedId={currentCard?.id || null} 
            onSelect={setCurrentCard} 
            onDelete={(id) => saveHistory(history.filter(i => i.id !== id))} 
            onClearAll={() => saveHistory([])} 
          />
        </section>

        <section className="col-span-8 flex flex-col gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 md:p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-amber-600"></div>
            
            <div className="mb-4">
              <h2 className="text-base font-bold text-stone-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> Orchestrate Deep Analysis Pipeline
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">Input an abstract or complex term to invoke asynchronous parsing.</p>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input 
                className="w-full h-12 bg-stone-50 border border-stone-200 focus:border-stone-400 outline-none rounded-xl px-4 font-medium tracking-wide transition-all text-sm shadow-inner" 
                value={inputValue} 
                onChange={(e) => setInputValue(e.target.value)} 
                placeholder="Type a word (e.g., Serendipity)..."
                disabled={isLoading}
              />
              <button 
                type="submit" 
                disabled={isLoading}
                className="h-12 px-6 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap text-sm"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Run Agent"}
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider mr-1">Try Term:</span>
              {SUGGESTIONS.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => setInputValue(word)}
                  className="px-2.5 py-1 text-xs bg-stone-100 hover:bg-amber-50 hover:text-amber-800 border border-stone-200 rounded-lg text-stone-600 transition-all font-mono"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {isWorkflowActive && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <AgentMonitor steps={steps} isActive={true} />
              </motion.div>
            )}
          </AnimatePresence>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 text-red-800 text-sm shadow-xs">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Engine Alert</span>
                <p className="text-xs text-red-700/90 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <VocabResult card={currentCard} isLoading={isLoading} />
        </section>
      </main>
    </div>
  );
}