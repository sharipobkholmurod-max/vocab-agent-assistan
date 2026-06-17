import { useState } from "react";
import { VocabCard } from "../types";
import { Search, Download, Trash2, Calendar, FileText, ChevronRight } from "lucide-react";

interface HistorySidebarProps {
  history: VocabCard[];
  selectedId: string | null;
  onSelect: (card: VocabCard) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function HistorySidebar({
  history,
  selectedId,
  onSelect,
  onDelete,
  onClearAll,
}: HistorySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredHistory = history.filter((item) =>
    item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.meaning.includes(searchQuery)
  );

  const handleExportTextFile = () => {
    if (history.length === 0) return;
    
    // Concatenate all learned card formatted blocks with double newlines
    const concatenatedBlocks = history
      .map((item) => item.rawFormat)
      .join("\n\n########################################\n\n");

    const blob = new Blob([concatenatedBlocks], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `vocab-agent-export-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-academic-cream border border-stone-200 rounded-xl flex flex-col h-full overflow-hidden">
      {/* Title & Stats */}
      <div className="p-4 border-b border-stone-200 bg-stone-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-stone-600" />
            <h3 className="font-serif font-bold text-stone-800 text-sm">Vocabulary Ledger</h3>
          </div>
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
            {history.length} Word{history.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Action Quickbuttons */}
        {history.length > 0 && (
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleExportTextFile}
              className="flex-1 px-2.5 py-1.5 bg-white border border-stone-200 hover:border-stone-350 hover:bg-stone-50 rounded-lg text-[11px] font-sans font-medium text-stone-700 flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Download className="w-3 h-3 text-stone-500" />
              Batch Export TXT
            </button>
            <button
              onClick={() => {
                if (confirm("Are you sure you want to clear your vocabulary history?")) {
                  onClearAll();
                }
              }}
              className="px-2.5 py-1.5 bg-white border border-stone-200 hover:border-red-200 hover:bg-red-50/50 hover:text-red-700 rounded-lg text-[11px] font-sans font-medium text-stone-500 flex items-center justify-center gap-1 transition-all cursor-pointer"
              title="Clear all local history"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Search Input bar */}
      <div className="px-3 py-2 bg-stone-50 border-b border-stone-150 relative">
        <Search className="w-3.5 h-3.5 absolute left-6 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          placeholder="Filter vocabulary Ledger..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-stone-200 focus:outline-none focus:border-stone-400 rounded-md pl-8 pr-3 py-1.5 text-xs font-sans placeholder-stone-400"
        />
      </div>

      {/* Words Collection List */}
      <div className="flex-1 overflow-y-auto divide-y divide-stone-100 max-h-[400px] md:max-h-[500px]">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-stone-400 font-sans text-xs italic">
            {searchQuery ? "No matching words found." : "Ledger is currently empty."}
          </div>
        ) : (
          filteredHistory.map((item) => {
            const isSelected = item.id === selectedId;
            const cardDate = new Date(item.timestamp).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            });

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className={`p-3 text-left transition-all cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? "bg-stone-800 text-white shadow-inner"
                    : "hover:bg-stone-100 bg-white"
                }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`font-serif font-bold text-sm truncate ${isSelected ? "text-white" : "text-stone-800"}`}>
                      {item.word}
                    </span>
                    <span
                      className={`font-mono text-[9px] px-1.5 py-0.2 rounded-sm ${
                        isSelected
                          ? "bg-stone-700 text-stone-300"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {item.partOfSpeech}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`text-[10px] font-mono truncate ${isSelected ? "text-stone-400" : "text-stone-400"}`}>
                      {item.phonetic}
                    </span>
                    <span className="text-stone-300 text-[10px]">•</span>
                    <span className={`text-xs truncate ${isSelected ? "text-stone-200" : "text-stone-600"}`}>
                      {item.meaning}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="w-2.5 h-2.5 text-stone-400" />
                    <span className="text-[9px] text-stone-400 font-sans">{cardDate}</span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className={`p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-stone-200 cursor-pointer ${
                      isSelected ? "hover:bg-stone-700 text-stone-300 hover:text-red-400" : "text-stone-400 hover:text-red-600"
                    }`}
                    title="Remove word"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className={`w-4 h-4 ${isSelected ? "text-stone-400" : "text-stone-300"}`} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
