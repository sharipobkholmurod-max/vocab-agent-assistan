import express from 'express';
import cors from 'cors';
import axios from 'axios';
import path from 'path';
const { HttpsProxyAgent } = require('https-proxy-agent');

const app = express();
const PORT = 3007;

app.use(cors());
app.use(express.json());

const TELEGRAM_BOT_TOKEN = '8910804528:AAGE_G9SF4PYdDa8KIP8ER3jm1-2rCXyA50'; 
const MY_TELEGRAM_CHAT_ID = '6598458462';

// 1. Translation Function
async function getChineseTranslation(text: string): Promise<string> {
  try {
    const res = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-cn`);
    return res.data.responseData.translatedText;
  } catch (e) { return "翻译暂不可用"; }
}

// 2. Telegram Sync with Proxy
async function pushSyncToTelegram(word: string, meaning: string, translation: string) {
  const formattedText = `📊 [Website Dashboard Sync]\n\nWord: ${word}\nMeaning: ${meaning}\n中文翻译: ${translation}\nSource: OpenClaw Core Engine Sync`;
  const proxyAgent = new HttpsProxyAgent('http://127.0.0.1:7897');

  try {
    await axios.post(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      { chat_id: MY_TELEGRAM_CHAT_ID, text: formattedText },
      { httpsAgent: proxyAgent }
    );
    console.log('✓ Telegram sync success.');
  } catch (err: any) {
    console.error('❌ Telegram sync failed:', err.message);
  }
}

// 3. API Route
app.post('/api/analyze', async (req, res) => {
  try {
    const word = (req.body.word || "").trim().toLowerCase();
    const dictRes = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    const data = dictRes.data[0];
    
    const meaning = data.meanings[0].definitions[0].definition;
    const translation = await getChineseTranslation(meaning);

    pushSyncToTelegram(word, meaning, translation);

    return res.json({
      isValid: true,
      word: data.word,
      phonetic: data.phonetic || `/${word}/`,
      partOfSpeech: data.meanings[0].partOfSpeech,
      meaning: meaning,
      example: data.meanings[0].definitions[0].example || "No example available.",
      translation: translation
    });
  } catch (err) {
    return res.status(404).json({ isValid: false, error: "Word not found." });
  }
});

app.use(express.static(path.join(__dirname, '../dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));

app.listen(PORT, () => console.log(`◇ Server running on http://localhost:${PORT}`));