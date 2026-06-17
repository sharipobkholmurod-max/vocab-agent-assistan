export interface VocabCard {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  translation: string;
  rawFormat: string;
  timestamp: number;
}

export interface AgentStep {
  id: string;
  label: string;
  status: "idle" | "running" | "completed" | "failed";
  description: string;
}
