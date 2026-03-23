/**
 * OpinionMind — Semantic COVID-19 Vaccination Analysis Platform
 * Modular Backend Dashboard UI
 */

import React, { useState, useEffect, useRef } from 'react';
import './index.css';
import './dashboard.css';

const API = 'http://localhost:5000/api';

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="nav-time">
      {time.toLocaleTimeString('en-IN', { hour12: false })} IST
    </span>
  );
}

function TickerBar() {
  const TICKER_ITEMS = [
    { icon: '🌍', label: 'Global Vaccinations', val: '13.4B+', trend: 'up' },
    { icon: '🦠', label: 'COVID Cases Today', val: '12,480', trend: 'down' },
    { icon: '💉', label: 'Doses Administered', val: '5.2M/day', trend: 'up' },
    { icon: '🧬', label: 'System Architecture', val: 'Modular REST API', trend: 'up' },
    { icon: '⚡', label: 'API Response Time', val: '< 80ms', trend: 'up' },
    { icon: '📡', label: 'System Status', val: 'OPERATIONAL', trend: 'up' },
  ];
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="ticker-bar">
      <div className="ticker-label">📡 LIVE</div>
      <div className="ticker-track">
        <div className="ticker-inner">
          {items.map((item, i) => (
            <span className="ticker-item" key={i}>
              <span className="ti-icon">{item.icon}</span>
              <span>{item.label}:</span>
              <span className="ti-val">{item.val}</span>
              <span className={item.trend === 'up' ? 'ti-up' : 'ti-down'}>
                {item.trend === 'up' ? '▲' : '▼'}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, colorClass }) {
  return (
    <div className={`g-card stat-card ${colorClass}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}

export default function App() {
  const [tweetText, setTweetText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastResult, setLastResult] = useState(null);
  
  const [analytics, setAnalytics] = useState({
    totalTweets: 0,
    sentimentStats: { positive: 0, negative: 0, neutral: 0 },
    vaccineStats: {},
    sideEffectFrequency: {},
    timeline: []
  });

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API}/analytics`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error("Failed to fetch analytics", e);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    const intervalId = setInterval(fetchAnalytics, 3000);
    return () => clearInterval(intervalId);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tweetText.trim()) return;
    
    setLoading(true);
    setError('');
    setLastResult(null);

    try {
      const res = await fetch(`${API}/analyzeTweet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: tweetText }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to analyze tweet');
      setLastResult(data);
      setTweetText('');
      fetchAnalytics(); // instant update after post
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="bg-mesh" />
      <div className="bg-grid" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-logo">
            <div className="logo-mark">
              <svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path className="logo-hex" d="M19 3L33 11V27L19 35L5 27V11L19 3Z" />
              </svg>
            </div>
            <div className="logo-text">
              <strong>OpinionMind</strong>
              <span>Modular Real-Time Dashboard</span>
            </div>
          </div>
          <div className="nav-right">
            <div className="live-badge"><div className="live-dot" />System Live</div>
            <LiveClock />
          </div>
        </div>
      </nav>

      <TickerBar />

      <main className="main" style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        
        <div className="hero" style={{ marginBottom: '2rem' }}>
          <div>
            <div className="hero-eye">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
              Modular Architecture · Real-Time Updates
            </div>
            <h1>
              Semantic Knowledge Driven<br />
              <span className="hl">Live Dashboard</span>
            </h1>
            <p className="hero-desc">
              Feed raw vaccination tweets into the NLP analysis pipeline and watch the semantic extraction unfold in real-time. The system is architecture-ready for OWL ontology plugin integration.
            </p>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* LEFT: Input Plane */}
          <div className="dash-left">
            <div className="g-card input-card">
              <div className="g-card-head">
                <div className="section-icon si-blue">📝</div>
                <div>
                  <h3>Submit Tweet for Analysis</h3>
                  <p>POST /analyzeTweet</p>
                </div>
              </div>
              <div className="g-card-body">
                <form onSubmit={handleSubmit}>
                  <textarea
                    className="f-textarea"
                    placeholder="E.g., I took Covishield yesterday and got a terrible fever..."
                    value={tweetText}
                    onChange={(e) => setTweetText(e.target.value)}
                    rows={4}
                    style={{ marginBottom: '1rem', width: '100%' }}
                  />
                  {error && <div className="alert-err" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}
                  <button type="submit" className="btn-run" disabled={loading} style={{ width: '100%' }}>
                    {loading ? 'Analyzing...' : '🔬 Run Semantic Analysis'}
                  </button>
                </form>
              </div>
            </div>

            {/* Immediate Result Card */}
            {lastResult && (
              <div className="g-card result-card" style={{ marginTop: '1.5rem', animation: 'fadeIn 0.3s ease' }}>
                <div className="g-card-head" style={{ background: 'rgba(6,255,165,0.1)' }}>
                  <div className="section-icon si-green">✅</div>
                  <div>
                    <h3>Analysis Result</h3>
                    <p>Semantic properties extracted instantly</p>
                  </div>
                </div>
                <div className="g-card-body">
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Raw Tweet</div>
                    <div style={{ fontStyle: 'italic' }}>"{lastResult.tweet}"</div>
                  </div>
                  <div className="result-grid">
                    <div className="res-item">
                      <span className="res-label">💉 Detected Vaccine</span>
                      <span className="res-val hi-blue">{lastResult.vaccine || 'None'}</span>
                    </div>
                    <div className="res-item">
                      <span className="res-label">🤒 Detected Side Effects</span>
                      <span className="res-val hi-rose">
                        {lastResult.sideEffect && lastResult.sideEffect.length > 0 
                          ? lastResult.sideEffect.join(', ') 
                          : 'None'}
                      </span>
                    </div>
                    <div className="res-item">
                      <span className="res-label">💬 Evaluated Sentiment</span>
                      <span className={`res-val hi-${lastResult.sentiment === 'negative' ? 'rose' : lastResult.sentiment === 'positive' ? 'green' : 'amber'}`}>
                        {lastResult.sentiment}
                      </span>
                    </div>
                  </div>
                  <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', fontSize: '0.7rem', borderRadius: '4px', textAlign: 'center' }}>
                    Semantic Mapping Ready: {lastResult.semanticReady ? 'TRUE' : 'FALSE'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Live Analytics */}
          <div className="dash-right">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              <div className="live-dot" style={{ width: 10, height: 10 }}></div>
              <h2 style={{ margin: 0 }}>Live Analytics Pipeline</h2>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginLeft: 'auto' }}>Polling GET /analytics (3s)</span>
            </div>

            <div className="stats-grid">
              <StatCard title="Total Tweets Analyzed" value={analytics.totalTweets} icon="📊" colorClass="bg-blue" />
              <StatCard title="Negative Mentions" value={analytics.sentimentStats.negative} icon="🔴" colorClass="bg-red" />
              <StatCard title="Positive Mentions" value={analytics.sentimentStats.positive} icon="🟢" colorClass="bg-green" />
              <StatCard title="Neutral Mentions" value={analytics.sentimentStats.neutral} icon="⚪" colorClass="bg-gray" />
            </div>

            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div className="g-card">
                <div className="g-card-head">
                  <div className="section-icon si-blue">💉</div>
                  <div><h3>Vaccine Distribution</h3></div>
                </div>
                <div className="g-card-body">
                  {Object.entries(analytics.vaccineStats).map(([vax, count]) => {
                    const pct = analytics.totalTweets ? (count / analytics.totalTweets) * 100 : 0;
                    return (
                      <div key={vax} style={{ marginBottom: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'capitalize' }}>
                          <span>{vax}</span>
                          <strong>{count}</strong>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--blue)', borderRadius: '3px', transition: 'width 0.5s ease' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="g-card">
                <div className="g-card-head">
                  <div className="section-icon si-amber">🤒</div>
                  <div><h3>Top Side Effects</h3></div>
                </div>
                <div className="g-card-body">
                  {Object.entries(analytics.sideEffectFrequency).map(([effect, count]) => {
                    const max = Math.max(1, ...Object.values(analytics.sideEffectFrequency));
                    const pct = (count / max) * 100;
                    return (
                      <div key={effect} style={{ marginBottom: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'capitalize' }}>
                          <span>{effect}</span>
                          <strong style={{ color: 'var(--rose)' }}>{count}</strong>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--rose)', borderRadius: '3px', transition: 'width 0.5s ease' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Advanced Sentiment & Timeline Card */}
              <div className="g-card" style={{ gridColumn: '1 / -1' }}>
                <div className="g-card-head">
                  <div className="section-icon si-green">📈</div>
                  <div><h3>Advanced Analytics overview</h3></div>
                </div>
                <div className="g-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                  
                  {/* Sentiment Stacked Bar */}
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: '0.7rem' }}>Global Sentiment Distribution</div>
                    <div style={{ display: 'flex', height: '14px', borderRadius: '7px', overflow: 'hidden' }}>
                      <div style={{ width: `${(analytics.sentimentStats.positive / Math.max(1, analytics.totalTweets)) * 100}%`, background: 'var(--primary)', transition: 'width 0.5s' }} title={`Positive: ${analytics.sentimentStats.positive}`}></div>
                      <div style={{ width: `${(analytics.sentimentStats.neutral / Math.max(1, analytics.totalTweets)) * 100}%`, background: 'var(--text-2)', transition: 'width 0.5s' }} title={`Neutral: ${analytics.sentimentStats.neutral}`}></div>
                      <div style={{ width: `${(analytics.sentimentStats.negative / Math.max(1, analytics.totalTweets)) * 100}%`, background: 'var(--rose)', transition: 'width 0.5s' }} title={`Negative: ${analytics.sentimentStats.negative}`}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.8rem', color: 'var(--text-3)' }}>
                      <span><span style={{color:'var(--primary)'}}>●</span> Positive ({analytics.sentimentStats.positive})</span>
                      <span><span style={{color:'var(--text-2)'}}>●</span> Neutral ({analytics.sentimentStats.neutral})</span>
                      <span><span style={{color:'var(--rose)'}}>●</span> Negative ({analytics.sentimentStats.negative})</span>
                    </div>
                  </div>

                  {/* Volume Timeline Bar Chart */}
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: '1.5rem' }}>Tweet Volume Timeline (Per Hour)</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '15px', height: '120px', paddingBottom: '10px', overflowX: 'auto' }}>
                      {analytics.timeline && analytics.timeline.length > 0 ? analytics.timeline.map((point, i) => {
                        const maxCount = Math.max(1, ...analytics.timeline.map(t => t.count));
                        const hPct = (point.count / maxCount) * 100;
                        return (
                          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: '35px' }}>
                            <div style={{ fontSize: '0.7rem', marginBottom: '6px', opacity: 0.9, fontWeight: 'bold' }}>{point.count}</div>
                            <div style={{ width: '100%', height: `${hPct}px`, minHeight: '8px', background: 'linear-gradient(0deg, var(--blue) 0%, rgba(56,189,248,0.5) 100%)', borderRadius: '4px 4px 0 0', transition: 'height 0.5s' }}></div>
                            <div style={{ fontSize: '0.65rem', marginTop: '8px', color: 'var(--text-3)' }}>{point.time}</div>
                          </div>
                        )
                      }) : <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', fontStyle: 'italic', margin: 'auto' }}>No timeline data available yet.</div>}
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
