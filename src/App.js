import React, { useCallback, useEffect, useState } from 'react';
import HomeScreen from './components/HomeScreen';
import PracticeScreen from './components/PracticeScreen';
import ResultScreen from './components/ResultScreen';
import WordManager from './components/WordManager';
import SettingsScreen from './components/SettingsScreen';
import { AudioService } from './services/AudioService';
import { History, Settings, WordRepo } from './services/WordStore';

/** Trộn ngẫu nhiên (Fisher–Yates) rồi lấy n từ đầu. */
function sample(list, n) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export default function App() {
  const [view, setView] = useState('home');
  const [words, setWords] = useState(() => WordRepo.all());
  const [settings, setSettings] = useState(() => Settings.load());
  const [history, setHistory] = useState(() => History.load());
  const [session, setSession] = useState(null); // { words, mode }
  const [results, setResults] = useState(null);

  useEffect(() => {
    AudioService.initialize();
  }, []);

  const reloadWords = useCallback(() => setWords(WordRepo.all()), []);

  const updateSettings = useCallback((patch) => {
    setSettings(Settings.save(patch));
  }, []);

  const start = useCallback(({ pool, size, mode }) => {
    setResults(null);
    setSession({ words: sample(pool, Math.min(size, pool.length)), mode });
    setView('practice');
  }, []);

  const finish = useCallback((res) => {
    const correct = res.filter((r) => r.correct).length;
    History.add({ total: res.length, correct });
    setHistory(History.load());
    setResults(res);
    setView('result');
  }, []);

  const retryWrong = useCallback(
    (wrongWords) => {
      setResults(null);
      setSession({ words: sample(wrongWords, wrongWords.length), mode: session?.mode || 'picture' });
      setView('practice');
    },
    [session]
  );

  if (view === 'practice' && session) {
    return (
      <PracticeScreen
        key={session.words.map((w) => w.id).join('|')}
        words={session.words}
        mode={session.mode}
        settings={settings}
        onFinish={finish}
        onExit={() => {
          AudioService.cancel();
          setView('home');
        }}
      />
    );
  }

  if (view === 'result' && results) {
    return (
      <ResultScreen
        results={results}
        settings={settings}
        onRetryWrong={retryWrong}
        onHome={() => setView('home')}
      />
    );
  }

  if (view === 'manage') {
    return <WordManager words={words} onChanged={reloadWords} onBack={() => setView('home')} />;
  }

  if (view === 'settings') {
    return (
      <SettingsScreen
        settings={settings}
        onChange={updateSettings}
        onBack={() => setView('home')}
      />
    );
  }

  return (
    <HomeScreen
      words={words}
      history={history}
      onStart={start}
      onManage={() => setView('manage')}
      onSettings={() => setView('settings')}
    />
  );
}
