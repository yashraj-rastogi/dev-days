import React, { useState, useCallback, useEffect } from 'react';
import './styles/index.css';
import './styles/animations.css';
import { moods } from './data/moods';
import { activities } from './data/activities';
import { timeOptions } from './data/timeOptions';
import { useVibeGenerator } from './hooks/useVibeGenerator';
import { useLocalStorage } from './hooks/useLocalStorage';

/* ======= Sub-Components ======= */

function AmbientBackground() {
  return (
    <div className="ambient-bg">
      <div className="particle" style={{ top: '10%', left: '20%' }} />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
    </div>
  );
}

function Header({ historyCount, onToggleHistory, theme, onToggleTheme }) {
  return (
    <header className="header">
      <div className="header-logo">
        <span className="logo-icon">♪</span>
        <h1>Playlist Vibe Matcher</h1>
      </div>
      <div className="header-actions">
        <button className="icon-btn" onClick={onToggleTheme} title="Toggle theme" id="theme-toggle">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button className="icon-btn" onClick={onToggleHistory} title="Vibe history" id="history-toggle">
          📜
          {historyCount > 0 && <span className="badge">{historyCount > 9 ? '9+' : historyCount}</span>}
        </button>
      </div>
    </header>
  );
}

function LanguageSelector({ selected, onSelect }) {
  const appLanguages = [
    { id: 'english', name: 'English', emoji: '🇬🇧' },
    { id: 'hindi', name: 'Hindi', emoji: '🇮🇳' },
    { id: 'punjabi', name: 'Punjabi', emoji: '🥁' },
  ];

  return (
    <div className="section" id="language-section">
      <div className="section-label">Language Preference</div>
      <div className="activity-grid" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        {appLanguages.map((lang) => (
          <button
            key={lang.id}
            className={`activity-pill${selected === lang.id ? ' selected' : ''}`}
            onClick={() => onSelect(lang.id)}
            id={`lang-${lang.id}`}
          >
            <span>{lang.emoji}</span>
            <span>{lang.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function MoodSelector({ selected, onSelect }) {
  return (
    <div className="section" id="mood-section">
      <div className="section-label">How are you feeling?</div>
      <div className="mood-grid">
        {moods.map((mood) => (
          <button
            key={mood.id}
            className={`mood-card${selected === mood.id ? ' selected' : ''}`}
            onClick={() => onSelect(mood.id)}
            style={{ '--mood-color': mood.color }}
            id={`mood-${mood.id}`}
          >
            <span className="mood-emoji">{mood.emoji}</span>
            <span className="mood-name">{mood.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ActivityPicker({ selected, onSelect }) {
  return (
    <div className="section" id="activity-section">
      <div className="section-label">What are you doing?</div>
      <div className="activity-grid">
        {activities.map((act) => (
          <button
            key={act.id}
            className={`activity-pill${selected === act.id ? ' selected' : ''}`}
            onClick={() => onSelect(act.id)}
            id={`activity-${act.id}`}
          >
            <span>{act.emoji}</span>
            <span>{act.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function EnergySlider({ value, onChange }) {
  const labels = ['Chill', 'Relaxed', 'Balanced', 'Upbeat', 'Intense'];
  return (
    <div className="section" id="energy-section">
      <div className="section-label">Energy level</div>
      <div className="energy-slider-container">
        <div className="energy-labels">
          <span>🧊 Chill</span>
          <span>🔥 Intense</span>
        </div>
        <input
          type="range"
          min="1"
          max="5"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="energy-slider"
          id="energy-slider"
        />
        <div className="energy-value">{labels[value - 1]}</div>
      </div>
    </div>
  );
}

function TimePicker({ selected, onSelect }) {
  return (
    <div className="section" id="time-section">
      <div className="section-label">Time of day</div>
      <div className="time-grid">
        {timeOptions.map((time) => (
          <button
            key={time.id}
            className={`time-card${selected === time.id ? ' selected' : ''}`}
            onClick={() => onSelect(time.id)}
            id={`time-${time.id}`}
          >
            <span className="time-emoji">{time.emoji}</span>
            <span className="time-name">{time.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="loading-container" id="loading-state">
      <div className="loading-bars">
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
        <div className="bar" />
      </div>
      <div className="loading-text">Finding your perfect vibe...</div>
    </div>
  );
}

function VibeResult({ vibe, onFavorite, isFavorited }) {
  const [copiedField, setCopiedField] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const copyToClipboard = useCallback((text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setToastMsg(`Copied "${text}"`);
      setTimeout(() => setCopiedField(null), 2000);
      setTimeout(() => setToastMsg(''), 2500);
    });
  }, []);

  const copyAll = useCallback(() => {
    const allText = `🎵 ${vibe.name}\n\n${vibe.description}\n\n🎸 Genres: ${vibe.genres.join(', ')}\n🎤 Artists: ${vibe.artists.join(', ')}\n📋 Playlist ideas: ${vibe.playlistNames.join(', ')}\n🔍 Search: ${vibe.searchTerms.join(', ')}`;
    navigator.clipboard.writeText(allText).then(() => {
      setCopiedField('all');
      setToastMsg('Copied vibe to clipboard!');
      setTimeout(() => setCopiedField(null), 2000);
      setTimeout(() => setToastMsg(''), 2500);
    });
  }, [vibe]);

  if (!vibe) return null;

  return (
    <div className="vibe-result" id="vibe-result">
      <div className="vibe-card">
        <h2 className="vibe-name">{vibe.name}</h2>
        <p className="vibe-description">{vibe.description}</p>

        {/* Genres */}
        <div className="vibe-section">
          <div className="vibe-section-title">Genres</div>
          <div className="genre-tags">
            {vibe.genres.map((genre, i) => (
              <span key={i} className="genre-tag">{genre}</span>
            ))}
          </div>
        </div>

        {/* Artists */}
        <div className="vibe-section">
          <div className="vibe-section-title">Artists you&apos;ll love</div>
          <div className="artist-list">
            {vibe.artists.map((artist, i) => (
              <div key={i} className="artist-item">
                <div className="artist-avatar">{artist.charAt(0)}</div>
                <span>{artist}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Playlist Names */}
        <div className="vibe-section">
          <div className="vibe-section-title">Playlist search ideas</div>
          <div className="playlist-list">
            {vibe.playlistNames.map((name, i) => (
              <div key={i} className="playlist-item">
                <span>🎵 {name}</span>
                <button
                  className={`playlist-copy-btn${copiedField === `pl_${i}` ? ' copied' : ''}`}
                  onClick={() => copyToClipboard(name, `pl_${i}`)}
                  title="Copy to clipboard"
                >
                  {copiedField === `pl_${i}` ? '✓' : '📋'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Search Terms */}
        {vibe.searchTerms?.length > 0 && (
          <div className="vibe-section">
            <div className="vibe-section-title">Search on any platform</div>
            <div className="search-terms">
              {vibe.searchTerms.map((term, i) => (
                <span
                  key={i}
                  className="search-term"
                  onClick={() => copyToClipboard(term, `st_${i}`)}
                  title="Click to copy"
                >
                  {copiedField === `st_${i}` ? '✓ Copied' : term}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Color Palette */}
        <div className="vibe-section">
          <div className="vibe-section-title">Vibe palette</div>
          <div className="color-palette">
            <div
              className="color-swatch"
              style={{ background: vibe.colors.primary }}
              onClick={() => copyToClipboard(vibe.colors.primary, 'c1')}
            >
              <span className="tooltip">{vibe.colors.primary}</span>
            </div>
            <div
              className="color-swatch"
              style={{ background: vibe.colors.secondary }}
              onClick={() => copyToClipboard(vibe.colors.secondary, 'c2')}
            >
              <span className="tooltip">{vibe.colors.secondary}</span>
            </div>
            <div
              className="color-swatch"
              style={{ background: vibe.colors.accent }}
              onClick={() => copyToClipboard(vibe.colors.accent, 'c3')}
            >
              <span className="tooltip">{vibe.colors.accent}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="vibe-actions">
          <button
            className={`action-btn${copiedField === 'all' ? ' copied' : ''}`}
            onClick={copyAll}
            id="copy-vibe-btn"
          >
            {copiedField === 'all' ? '✓ Copied!' : '📋 Copy Vibe'}
          </button>
          <button
            className={`action-btn${isFavorited ? ' favorited' : ''}`}
            onClick={onFavorite}
            id="favorite-vibe-btn"
          >
            {isFavorited ? '❤️ Favorited' : '🤍 Favorite'}
          </button>
        </div>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div className="toast-container">
          <div className="toast">{toastMsg}</div>
        </div>
      )}
    </div>
  );
}

function HistoryPanel({ history, favorites, onClose, onSelect, onClear }) {
  return (
    <>
      <div className="history-overlay" onClick={onClose} />
      <div className="history-panel" id="history-panel">
        <div className="history-header">
          <h3>Vibe History</h3>
          <button className="history-close-btn" onClick={onClose}>✕</button>
        </div>

        {history.length === 0 ? (
          <div className="history-empty">
            <p>No vibes yet. Generate your first one! ✨</p>
          </div>
        ) : (
          <>
            {history.map((vibe, i) => (
              <div key={vibe.id || i} className="history-item" onClick={() => onSelect(vibe)}>
                <div className="history-item-name">
                  {favorites.includes(vibe.id) ? '❤️ ' : ''}{vibe.name}
                </div>
                <div className="history-item-meta">
                  {vibe.mood} · {vibe.activity} · Energy {vibe.energy}
                </div>
                <div className="history-item-colors">
                  <div className="mini-swatch" style={{ background: vibe.colors?.primary }} />
                  <div className="mini-swatch" style={{ background: vibe.colors?.secondary }} />
                  <div className="mini-swatch" style={{ background: vibe.colors?.accent }} />
                </div>
              </div>
            ))}
            <button className="clear-history-btn" onClick={onClear}>
              Clear History
            </button>
          </>
        )}
      </div>
    </>
  );
}

/* ======= Main App ======= */

export default function App() {
  // Input state
  const [mood, setMood] = useState(null);
  const [activity, setActivity] = useState(null);
  const [energy, setEnergy] = useState(3);
  const [timeOfDay, setTimeOfDay] = useState(null);

  // UI state
  const [showHistory, setShowHistory] = useState(false);
  const [theme, setTheme] = useLocalStorage('vibe-theme', 'dark');

  // Persisted state
  const [history, setHistory] = useLocalStorage('vibe-history', []);
  const [favorites, setFavorites] = useLocalStorage('vibe-favorites', []);
  const [language, setLanguage] = useLocalStorage('vibe-language', 'english');

  // Vibe generation
  const { generate, currentVibe, isGenerating, setCurrentVibe } = useVibeGenerator();

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Apply dynamic vibe colors to CSS variables
  useEffect(() => {
    if (currentVibe?.colors?.cssVars) {
      const root = document.documentElement;
      Object.entries(currentVibe.colors.cssVars).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }
  }, [currentVibe]);

  // Update CSS vibe hue when mood changes (for ambient preview)
  useEffect(() => {
    if (mood) {
      const moodData = moods.find((m) => m.id === mood);
      if (moodData) {
        document.documentElement.style.setProperty('--vibe-hue', moodData.hue);
        document.documentElement.style.setProperty('--vibe-saturation', `${moodData.saturation}%`);
      }
    }
  }, [mood]);

  const canGenerate = mood && activity && timeOfDay;

  const handleGenerate = async () => {
    if (!canGenerate || isGenerating) return;

    // Get actual vibe data for favorites to train personalization
    const favoritedVibesData = history.filter(v => favorites.includes(v.id));

    const vibe = await generate({ 
      mood, activity, energy, timeOfDay, 
      language, userFavorites: favoritedVibesData 
    });

    if (vibe) {
      setHistory((prev) => [vibe, ...prev].slice(0, 50));
    }
  };

  const handleFavorite = () => {
    if (!currentVibe) return;
    setFavorites((prev) =>
      prev.includes(currentVibe.id)
        ? prev.filter((id) => id !== currentVibe.id)
        : [...prev, currentVibe.id]
    );
  };

  const handleHistorySelect = (vibe) => {
    setCurrentVibe(vibe);
    setMood(vibe.mood);
    setActivity(vibe.activity);
    setEnergy(vibe.energy);
    setTimeOfDay(vibe.timeOfDay);
    setShowHistory(false);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <>
      <AmbientBackground />
      <div className="app-container">
        <Header
          historyCount={history.length}
          onToggleHistory={() => setShowHistory(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {/* Hero */}
        <div className="hero">
          <h2>
            Discover Your <span className="gradient-text">Perfect Vibe</span>
          </h2>
          <p>
            Tell us your mood, activity, and energy — we&apos;ll craft the perfect musical aesthetic for your moment.
          </p>
        </div>

        {/* Input Sections */}
        <LanguageSelector selected={language} onSelect={setLanguage} />
        <MoodSelector selected={mood} onSelect={setMood} />
        {mood && <ActivityPicker selected={activity} onSelect={setActivity} />}
        {mood && activity && <EnergySlider value={energy} onChange={setEnergy} />}
        {mood && activity && <TimePicker selected={timeOfDay} onSelect={setTimeOfDay} />}

        {/* Generate Button */}
        {canGenerate && (
          <div className="generate-section" style={{ animation: 'fadeInUp 0.4s ease both' }}>
            <button
              className={`generate-btn${isGenerating ? ' generating' : ''}`}
              onClick={handleGenerate}
              disabled={isGenerating}
              id="generate-btn"
            >
              {isGenerating ? '✨ Generating...' : '✨ Generate My Vibe'}
            </button>
          </div>
        )}

        {/* Loading */}
        {isGenerating && <LoadingState />}

        {/* Result */}
        {!isGenerating && currentVibe && (
          <VibeResult
            vibe={currentVibe}
            onFavorite={handleFavorite}
            isFavorited={favorites.includes(currentVibe.id)}
          />
        )}

        {/* Footer */}
        <footer className="footer">
          <p>Built with ♪ for music lovers everywhere</p>
        </footer>
      </div>

      {/* History Panel */}
      {showHistory && (
        <HistoryPanel
          history={history}
          favorites={favorites}
          onClose={() => setShowHistory(false)}
          onSelect={handleHistorySelect}
          onClear={() => { setHistory([]); setFavorites([]); }}
        />
      )}
    </>
  );
}
