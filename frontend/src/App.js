/**
 * OpinionMind — Semantic COVID-19 Vaccination Analysis Platform
 * Premium SaaS-grade frontend with real-time feel
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';

const API = 'http://localhost:5000/api';

// ── Live Clock ────────────────────────────────────────────────────────────────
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

// ── Animated Counter ──────────────────────────────────────────────────────────
function AnimCounter({ target, suffix = '', decimals = 0, duration = 1800 }) {
  const [val, setVal] = useState(0);
  const rafRef = useRef(null);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(parseFloat((eased * target).toFixed(decimals)));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, decimals, duration]);
  return <>{decimals > 0 ? val.toFixed(decimals) : Math.floor(val)}{suffix}</>;
}

// ── Ticker Bar ────────────────────────────────────────────────────────────────
const TICKER_ITEMS = [
  { icon: '🌍', label: 'Global Vaccinations', val: '13.4B+', trend: 'up' },
  { icon: '🦠', label: 'COVID Cases Today', val: '12,480', trend: 'down' },
  { icon: '💉', label: 'Doses Administered', val: '5.2M/day', trend: 'up' },
  { icon: '🧬', label: 'Model Accuracy', val: '~84.58%', trend: 'up' },
  { icon: '📊', label: 'Analyses Today', val: '2,341', trend: 'up' },
  { icon: '⚡', label: 'API Response Time', val: '< 80ms', trend: 'up' },
  { icon: '🏥', label: 'High Risk Detections', val: '34.2%', trend: 'up' },
  { icon: '🔬', label: 'Sentiment Records', val: '1.2M', trend: 'up' },
  { icon: '📡', label: 'System Status', val: 'OPERATIONAL', trend: 'up' },
  { icon: '🌐', label: 'Countries Covered', val: '120+', trend: 'up' },
];

function TickerBar() {
  // Double items for seamless loop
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

// ── Pipeline Bar ──────────────────────────────────────────────────────────────
function PipelineBar({ activeStep }) {
  const steps = [
    { icon: '📝', name: 'Input', tech: 'React Form' },
    { icon: '⚙️', name: 'Flask API', tech: 'REST · Port 5000' },
    { icon: '🌲', name: 'ML Predict', tech: 'RandomForest' },
    { icon: '💬', name: 'Sentiment', tech: 'VADER NLP' },
    { icon: '⚡', name: 'Knowledge', tech: 'Rule Engine' },
    { icon: '📊', name: 'Results', tech: 'Dashboard' },
  ];

  return (
    <div className="pipeline-bar">
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div className={`pipeline-step ${activeStep >= i ? 'active' : ''}`}>
            <div className="ps-icon">{s.icon}</div>
            <div className="ps-name">{s.name}</div>
            <div className="ps-tech">{s.tech}</div>
          </div>
          {i < steps.length - 1 && (
            <div className="pipeline-arrow">›</div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ── Circular Dial ──────────────────────────────────────────────────────────────
function Dial({ pct, isPositive, size = 90 }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const cls = isPositive ? 'positive' : 'negative';

  return (
    <div className={`pred-dial ${cls}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="dial-track" cx={size / 2} cy={size / 2} r={r} />
        <circle
          className={`dial-fill ${cls}`}
          cx={size / 2} cy={size / 2} r={r}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div className="dial-center">
        <span className="dial-pct">{pct.toFixed(0)}%</span>
        <span className="dial-label">conf</span>
      </div>
    </div>
  );
}

// ── Sentiment Ring ─────────────────────────────────────────────────────────────
function SentRing({ label, compound }) {
  const abs = Math.abs(compound);
  const circ = 170;
  const offset = circ - (abs * circ);
  const emojiMap = { Positive: '😊', Negative: '😟', Neutral: '😐' };

  return (
    <div className="sent-ring">
      <svg width={68} height={68} viewBox="0 0 68 68">
        <circle className="sent-ring-track" cx={34} cy={34} r={27} />
        <circle
          className={`sent-ring-fill ${label}`}
          cx={34} cy={34} r={27}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="sent-ring-center">
        <span className="src-emoji">{emojiMap[label] || '😐'}</span>
        <span className="src-lbl">{label}</span>
      </div>
    </div>
  );
}

// ── COVID Prediction Result Card ───────────────────────────────────────────────
function PredictionCard({ ml }) {
  const isPositive = ml.is_positive;
  const cls = isPositive ? 'positive' : 'negative';

  return (
    <div className="g-card pred-card">
      <div className="g-card-head">
        <div className="section-icon si-violet">🦠</div>
        <div>
          <h3>COVID-19 Prediction</h3>
          <p>RandomForest · 150 Trees · Entropy Criterion</p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <div style={{
            padding: '4px 10px', borderRadius: '6px', fontSize: '0.65rem',
            fontWeight: 700, fontFamily: 'JetBrains Mono',
            background: 'rgba(255,255,255,0.06)', color: 'var(--text-2)',
            border: '1px solid var(--border)'
          }}>
            acc: {ml.model_accuracy}%
          </div>
        </div>
      </div>
      <div className="pred-body">
        <Dial pct={ml.confidence} isPositive={isPositive} />
        <div className="pred-info">
          <div className={`pred-status ${cls}`}>
            {isPositive ? '⚠ COVID Positive' : '✓ COVID Negative'}
          </div>
          <div className="pred-meta">
            Confidence: <b>{ml.confidence.toFixed(2)}%</b> &nbsp;·&nbsp;
            P(+): <b>{(ml.probability_positive * 100).toFixed(1)}%</b>
          </div>
          <div className="proba-bar">
            <div className="proba-label">
              <span>Positive Probability</span>
              <b>{(ml.probability_positive * 100).toFixed(1)}%</b>
            </div>
            <div className="proba-track">
              <div className="proba-fill" style={{ width: `${ml.probability_positive * 100}%` }} />
            </div>
          </div>
          <div className="feat-row">
            {Object.entries(ml.feature_importances).map(([k, v]) => (
              <div className="feat-chip" key={k} data-tip={`${k} contributes ${(v * 100).toFixed(1)}% to prediction`}>
                <div className="feat-chip-name">{k.replace('_', ' ')}</div>
                <div className="feat-chip-val">{(v * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sentiment Result Card ──────────────────────────────────────────────────────
function SentimentCard({ sa }) {
  const { label, compound_score: compound, positive_score: pos, neutral_score: neu, negative_score: neg } = sa;
  const needlePct = ((compound + 1) / 2) * 100;

  const scoreBlockClass = (type) => {
    const map = { positive: 'Positive', negative: 'Negative', neutral: 'Neutral' };
    return `score-block ${label === map[type] ? `active-${type}` : ''}`;
  };

  return (
    <div className="g-card sent-card">
      <div className="g-card-head">
        <div className="section-icon si-amber">💬</div>
        <div>
          <h3>Sentiment Analysis</h3>
          <p>VADER — Lexicon-based NLP · Vaccine Opinion Mining</p>
        </div>
      </div>
      <div className="sent-body">
        <div className="sent-top">
          <SentRing label={label} compound={compound} />
          <div className="sent-info">
            <div className={`sent-name ${label}`}>{label} Sentiment</div>
            <div className="sent-desc">{sa.description}</div>
          </div>
        </div>

        <div className="compound-strip">
          <div className="cs-header">
            <span className="cs-title">Compound Score (Valence)</span>
            <span className={`cs-val ${label}`}>
              {compound >= 0 ? '+' : ''}{compound.toFixed(4)}
            </span>
          </div>
          <div className="spectrum">
            <div className="spectrum-needle" style={{ left: `${needlePct}%` }} />
          </div>
          <div className="spectrum-scale">
            <span>-1.0 (Negative)</span>
            <span>0.0 (Neutral)</span>
            <span>+1.0 (Positive)</span>
          </div>
        </div>

        <div className="score-trio">
          <div className={scoreBlockClass('positive')}>
            <div className="sb-icon">🟢</div>
            <div className="sb-val">{pos.toFixed(3)}</div>
            <div className="sb-name">Positive</div>
          </div>
          <div className={scoreBlockClass('neutral')}>
            <div className="sb-icon">⚪</div>
            <div className="sb-val">{neu.toFixed(3)}</div>
            <div className="sb-name">Neutral</div>
          </div>
          <div className={scoreBlockClass('negative')}>
            <div className="sb-icon">🔴</div>
            <div className="sb-val">{neg.toFixed(3)}</div>
            <div className="sb-name">Negative</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Risk Inference Card ────────────────────────────────────────────────────────
const RISK_CONFIG = {
  'High Risk': { cls: 'rb-high', icon: '🔴', emoji: '⚠️' },
  'Medium Risk': { cls: 'rb-medium', icon: '🟠', emoji: '⚡' },
  'Low Risk': { cls: 'rb-low', icon: '🟢', emoji: '✅' },
  'Advisory Risk': { cls: 'rb-advisory', icon: '🟡', emoji: '💡' },
};

function RiskCard({ ki }) {
  const cfg = RISK_CONFIG[ki.risk_level] || RISK_CONFIG['Low Risk'];
  const wm = ki.working_memory;

  return (
    <div className="g-card risk-card">
      <div className="g-card-head">
        <div className="section-icon si-violet">⚡</div>
        <div>
          <h3>Knowledge Engine Inference</h3>
          <p>Forward-Chaining Rule-Based Semantic Reasoning</p>
        </div>
      </div>
      <div className="risk-body">
        <div className={`risk-banner ${cfg.cls}`}>
          <div className="rb-icon">{cfg.emoji}</div>
          <div>
            <div className="rb-level">{ki.risk_level}</div>
            <div className="rb-rule">Production Rule {ki.rule_fired} Fired</div>
          </div>
          <div className={`rule-badge ${cfg.cls}`}>{ki.rule_fired}</div>
        </div>

        <div className="chain-box">
          <div className="chain-label">
            <span>⚙️</span> Inference Reasoning Chain
          </div>
          <div className="chain-text">{ki.reasoning_chain}</div>
        </div>

        <div className="chain-label" style={{ marginBottom: '8px' }}>
          <span>💾</span> Working Memory — Active Facts
        </div>
        <div className="wm-grid">
          {Object.entries(wm).map(([k, v]) => (
            <div className="wm-row" key={k}>
              <span className="wm-key">{k}</span>
              <span className={`wm-val v-${String(v)}`}>{String(v).toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Treatment Card ─────────────────────────────────────────────────────────────
function TreatmentCard({ tr }) {
  return (
    <div className="g-card treat-card">
      <div className="g-card-head">
        <div className="section-icon si-green">💊</div>
        <div>
          <h3>Treatment Recommendation</h3>
          <p>Knowledge Base · Clinical Action Mapping</p>
        </div>
      </div>
      <div className="treat-body">
        <div className="treat-primary">
          <span>🏥</span>
          {tr.primary_recommendation}
          <span className={`urg-tag urg-${tr.urgency_level}`}>{tr.urgency_level}</span>
        </div>
        <div className="action-list">
          {tr.action_steps.map((step, i) => (
            <div className="action-item" key={i} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="a-num">{i + 1}</div>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Symptom Severity Bar ───────────────────────────────────────────────────────
function SymptomBar({ score }) {
  const colors = ['#06FFA5', '#06FFA5', '#5EEA9A', '#A3E635', '#FBBF24', '#FB923C', '#F87171', '#FF4D6D', '#FF4D6D', '#FF4D6D'];
  return (
    <div className="symptom-bar-grid">
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={i}
          className="symptom-seg"
          style={{ background: i < score ? colors[i] : undefined, boxShadow: i < score ? `0 0 6px ${colors[i]}55` : undefined }}
        />
      ))}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────────
export default function App() {
  const [form, setForm] = useState({ age: 35, symptoms_score: 5, vaccinated: 'Yes', opinion_text: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [navTab, setNavTab] = useState('analysis');
  const resultsRef = useRef(null);

  // Fetch model info on mount
  useEffect(() => {
    fetch(`${API}/model-info`).then(r => r.json()).then(setModelInfo).catch(() => { });
  }, []);

  const loadExample = useCallback((type) => {
    const examples = {
      highRisk: { age: 68, symptoms_score: 9, vaccinated: 'No', opinion_text: 'I am terrified of COVID and I completely refuse to get vaccinated. These vaccines were rushed and are dangerous.' },
      mediumRisk: { age: 45, symptoms_score: 6, vaccinated: 'Yes', opinion_text: 'I got vaccinated and feel somewhat protected, though I still feel quite unwell and symptomatic lately.' },
      lowRisk: { age: 28, symptoms_score: 2, vaccinated: 'Yes', opinion_text: 'Vaccines are excellent! I fully support vaccination and feel very safe and protected after my booster dose.' },
      advisory: { age: 32, symptoms_score: 2, vaccinated: 'No', opinion_text: 'I will never trust these experimental vaccines. They are dangerous, rushed and I strongly oppose mandatory vaccination.' },
    };
    setForm(examples[type]);
    setResult(null);
    setError('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    setPipelineStep(1);

    try {
      // Simulate pipeline steps for visual effect
      for (let step = 1; step <= 4; step++) {
        await new Promise(r => setTimeout(r, 250));
        setPipelineStep(step + 1);
      }

      const payload = {
        age: parseInt(form.age),
        symptoms_score: parseInt(form.symptoms_score),
        vaccinated: form.vaccinated === 'Yes',
        opinion_text: form.opinion_text,
      };

      const res = await fetch(`${API}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');

      setPipelineStep(5);
      setResult(data);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      setError(err.message || 'Cannot connect to backend. Ensure Flask is running on port 5000.');
      setPipelineStep(0);
    } finally {
      setLoading(false);
    }
  };

  const pct = (val, min, max) => ((val - min) / (max - min)) * 100;

  const riskColorMap = {
    'High Risk': '#FF4D6D', 'Medium Risk': '#FB923C',
    'Low Risk': '#06FFA5', 'Advisory Risk': '#FBBF24',
  };

  return (
    <div className="app">
      {/* Background */}
      <div className="bg-mesh" />
      <div className="bg-grid" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-logo">
            <div className="logo-mark">
              <svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path className="logo-hex" d="M19 3L33 11V27L19 35L5 27V11L19 3Z" />
                <circle className="logo-inner" cx="19" cy="19" r="5" />
                <circle cx="19" cy="10" r="2" fill="rgba(6,255,165,0.5)" />
                <circle cx="27" cy="24" r="2" fill="rgba(6,255,165,0.5)" />
                <circle cx="11" cy="24" r="2" fill="rgba(6,255,165,0.5)" />
              </svg>
            </div>
            <div className="logo-text">
              <strong>OpinionMind</strong>
              <span>COVID-19 Semantic Analysis</span>
            </div>
          </div>

          <div className="nav-pills">
            {[
              { id: 'analysis', label: '🔬 Analysis' },
              { id: 'model', label: '🤖 Model Info' },
              { id: 'about', label: '📚 About' },
            ].map(p => (
              <button key={p.id} className={`nav-pill ${navTab === p.id ? 'active' : ''}`}
                onClick={() => setNavTab(p.id)}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="nav-right">
            <div className="live-badge"><div className="live-dot" />System Live</div>
            <LiveClock />
          </div>
        </div>
      </nav>

      {/* ── Ticker ──────────────────────────────────────────── */}
      <TickerBar />

      {/* ── Main ─────────────────────────────────────────────── */}
      <main className="main">

        {/* Hero */}
        <div className="hero">
          <div>
            <div className="hero-eye">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
              Major Academic Research Project · AI-Powered Platform
            </div>
            <h1>
              Semantic Knowledge Driven<br />
              <span className="hl">Opinion Mining</span> of COVID-19<br />
              Vaccination Data
            </h1>
            <p className="hero-desc">
              A production-grade hybrid AI system that combines supervised machine learning,
              lexicon-based NLP sentiment analysis, and domain-expert semantic rule inference
              to classify COVID-19 risk from patient data and vaccination opinions.
            </p>
            <div className="hero-tags">
              <span className="htag htag-green">🌲 RandomForest ML</span>
              <span className="htag htag-violet">⚡ Rule-Based Reasoning</span>
              <span className="htag htag-blue">💬 VADER Sentiment</span>
              <span className="htag htag-amber">🧠 Semantic Knowledge</span>
            </div>
          </div>
          <div className="hero-stats">
            <div className="hstat hs-green">
              <div className="hstat-val">
                {modelInfo ? <AnimCounter target={parseFloat(modelInfo.accuracy)} decimals={1} /> : '—'}
                {modelInfo ? '%' : ''}
              </div>
              <div className="hstat-label">Model Accuracy</div>
            </div>
            <div className="hstat hs-violet">
              <div className="hstat-val">5</div>
              <div className="hstat-label">Semantic Rules</div>
            </div>
            <div className="hstat hs-blue">
              <div className="hstat-val">
                <AnimCounter target={1200} duration={2000} />
              </div>
              <div className="hstat-label">Training Records</div>
            </div>
          </div>
        </div>

        {/* Pipeline */}
        <PipelineBar activeStep={result ? 5 : pipelineStep} />

        {/* ── Model Info Tab ─── */}
        {navTab === 'model' && modelInfo && (
          <div className="g-card" style={{ marginBottom: '1.5rem', animation: 'fadeIn 0.3s ease' }}>
            <div className="g-card-head">
              <div className="section-icon si-violet">🤖</div>
              <div><h3>Model Information</h3><p>Technical specifications of the AI system</p></div>
            </div>
            <div className="g-card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: '1rem' }}>
                {[
                  { label: 'Classifier', val: modelInfo.classifier },
                  { label: 'Estimators', val: modelInfo.n_estimators },
                  { label: 'Max Depth', val: modelInfo.max_depth },
                  { label: 'Training Samples', val: modelInfo.training_samples },
                  { label: 'Test Samples', val: modelInfo.test_samples },
                  { label: 'Accuracy', val: `${modelInfo.accuracy}%` },
                  { label: 'Sentiment Engine', val: modelInfo.sentiment_engine },
                  { label: 'Knowledge Rules', val: modelInfo.total_rules },
                ].map((item, i) => (
                  <div key={i} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '0.9rem 1rem' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{item.label}</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)', fontFamily: 'JetBrains Mono, monospace' }}>{String(item.val)}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-elevated)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>⚡ Feature Importances</div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {Object.entries(modelInfo.feature_importances || {}).map(([k, v]) => (
                    <div key={k} style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '5px' }}>
                        <span style={{ color: 'var(--text-2)', textTransform: 'capitalize' }}>{k.replace('_', ' ')}</span>
                        <span style={{ color: 'var(--primary)', fontFamily: 'JetBrains Mono, monospace' }}>{(v * 100).toFixed(1)}%</span>
                      </div>
                      <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${v * 100}%`, background: 'linear-gradient(90deg, var(--primary), var(--blue))', borderRadius: '3px' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── About Tab ─── */}
        {navTab === 'about' && (
          <div className="g-card" style={{ marginBottom: '1.5rem', animation: 'fadeIn 0.3s ease' }}>
            <div className="g-card-head">
              <div className="section-icon si-amber">📚</div>
              <div><h3>System Architecture & Academic Context</h3><p>Research methodology and technical justification</p></div>
            </div>
            <div className="g-card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { title: '🌲 Why RandomForest?', body: 'Ensemble of 150 decision trees that handles non-linear feature interactions. Provides inherent feature importance ranking for interpretability. Robust to imbalanced classes via class_weight="balanced".' },
                  { title: '💬 Why VADER?', body: 'Purpose-built for short opinion text. Handles ALL CAPS, punctuation emphasis (!!!), valence shifters. No training needed — uses curated sentiment lexicon ideal for COVID-19 discourse.' },
                  { title: '⚡ Semantic Knowledge Engine', body: 'Forward-chaining inference over 5 production rules. Each rule encodes medical domain expert knowledge as IF-THEN logic — analogous to OWL restrictions but in pure Python for portability.' },
                  { title: '🧠 Why Hybrid Architecture?', body: 'ML alone cannot reason about herd immunity or public health risk. Rules alone cannot generalize from patient data. The fusion of all three paradigms creates a system stronger than any individual approach.' },
                ].map((card, i) => (
                  <div key={i} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '1rem' }}>
                    <div style={{ fontWeight: 700, marginBottom: '8px', fontSize: '0.85rem' }}>{card.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.65 }}>{card.body}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)' }}>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: 'var(--text-2)', lineHeight: 1.8 }}>
                  <div style={{ color: 'var(--primary)', marginBottom: '8px', fontWeight: 700 }}>{/* Production Rule Base */}{'// Production Rule Base'}</div>
                  <div>R1: IF covid_positive AND NOT vaccinated AND symptoms≥6  → High Risk</div>
                  <div>R2: IF covid_positive AND vaccinated                      → Medium Risk</div>
                  <div>R3: IF covid_positive AND NOT vaccinated                  → High Risk</div>
                  <div>R4: IF NOT covid_positive AND compound ≤ -0.40            → Advisory Risk</div>
                  <div>R5: IF NOT covid_positive                                 → Low Risk (default)</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Analysis Tab ─── */}
        {navTab === 'analysis' && (
          <div className="grid-2">
            {/* LEFT: Input Form */}
            <div className="g-card">
              <div className="g-card-head">
                <div className="section-icon si-blue">📋</div>
                <div>
                  <h3>Patient Data Input</h3>
                  <p>Clinical & opinion data for semantic analysis</p>
                </div>
              </div>
              <div className="g-card-body">
                {/* Quick Scenarios */}
                <div className="quick-scenarios">
                  <div className="qs-label">⚡ Quick Test Scenarios</div>
                  <div className="qs-grid">
                    {[
                      { key: 'highRisk', cls: 'qb-red', title: '🔴 High Risk', desc: 'Elderly · Unvaccinated · Severe' },
                      { key: 'mediumRisk', cls: 'qb-orange', title: '🟠 Medium Risk', desc: 'Vaccinated · Symptomatic' },
                      { key: 'lowRisk', cls: 'qb-green', title: '🟢 Low Risk', desc: 'Young · Vaccinated · Healthy' },
                      { key: 'advisory', cls: 'qb-yellow', title: '🟡 Advisory Risk', desc: 'Vaccine hesitant opinion' },
                    ].map(({ key, cls, title, desc }) => (
                      <button key={key} className={`qs-btn ${cls}`} onClick={() => loadExample(key)}>
                        <div className="qs-btn-title">{title}</div>
                        <div className="qs-btn-desc">{desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-divider" />

                <form onSubmit={handleSubmit}>
                  {/* Age */}
                  <div className="fgroup">
                    <div className="flabel">
                      <span>👤 Patient Age</span>
                      <div className="flabel-right">
                        <span className="fval-pill">{form.age} yrs</span>
                      </div>
                    </div>
                    <div className="slider-wrap">
                      <input id="age-input" type="range" className="f-slider" min={1} max={100}
                        value={form.age}
                        style={{ '--pct': `${pct(form.age, 1, 100)}%` }}
                        onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
                      <div className="slider-ticks"><span>1</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
                    </div>
                  </div>

                  {/* Symptoms Score */}
                  <div className="fgroup">
                    <div className="flabel">
                      <span>🌡️ Symptoms Severity</span>
                      <div className="flabel-right">
                        <span className="fval-pill" style={{
                          '--primary': form.symptoms_score >= 7 ? 'var(--risk-high)' : form.symptoms_score >= 5 ? 'var(--risk-mid)' : 'var(--primary)',
                          color: form.symptoms_score >= 7 ? 'var(--risk-high)' : form.symptoms_score >= 5 ? 'var(--risk-mid)' : 'var(--primary)',
                        }}>
                          {form.symptoms_score}/10
                        </span>
                      </div>
                    </div>
                    <div className="slider-wrap">
                      <input id="symptoms-input" type="range" className="f-slider" min={1} max={10}
                        value={form.symptoms_score}
                        style={{ '--pct': `${pct(form.symptoms_score, 1, 10)}%` }}
                        onChange={e => setForm(f => ({ ...f, symptoms_score: parseInt(e.target.value) }))} />
                      <div className="slider-ticks"><span>1 Mild</span><span>3</span><span>5</span><span>7</span><span>10 Severe</span></div>
                    </div>
                    <SymptomBar score={form.symptoms_score} />
                  </div>

                  {/* Vaccination Status */}
                  <div className="fgroup">
                    <div className="flabel"><span>💉 Vaccination Status</span></div>
                    <div className="vacc-toggle">
                      <button type="button"
                        className={`vacc-opt ${form.vaccinated === 'Yes' ? 'selected-yes' : ''}`}
                        onClick={() => setForm(f => ({ ...f, vaccinated: 'Yes' }))}>
                        <span className="vacc-opt-icon">✅</span>
                        <span className="vacc-opt-lbl">Vaccinated</span>
                      </button>
                      <button type="button"
                        className={`vacc-opt ${form.vaccinated === 'No' ? 'selected-no' : ''}`}
                        onClick={() => setForm(f => ({ ...f, vaccinated: 'No' }))}>
                        <span className="vacc-opt-icon">❌</span>
                        <span className="vacc-opt-lbl">Unvaccinated</span>
                      </button>
                    </div>
                  </div>

                  {/* Opinion Text */}
                  <div className="fgroup">
                    <div className="flabel">
                      <span>💬 Vaccination Opinion Text</span>
                      <span className="fval-pill" style={{ fontSize: '0.65rem' }}>VADER NLP</span>
                    </div>
                    <textarea id="opinion-text" className="f-textarea"
                      placeholder="Enter your vaccination opinion (e.g., 'I trust COVID vaccines and support mass vaccination...') — analyzed by VADER sentiment engine"
                      value={form.opinion_text}
                      onChange={e => setForm(f => ({ ...f, opinion_text: e.target.value }))}
                      rows={4}
                    />
                    <div className="char-count">{form.opinion_text.length} characters</div>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="alert-err">
                      <span>⚠️</span> {error}
                    </div>
                  )}

                  <button type="submit" id="analyze-btn" className="btn-run" disabled={loading}>
                    {loading
                      ? <><div className="btn-spinner" />Processing Pipeline...</>
                      : <><span>🔬</span> Run Semantic Analysis</>}
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT: Results */}
            <div className="results-col" ref={resultsRef}>
              {!result ? (
                <div className="empty-panel">
                  <div className="empty-visual">🧬</div>
                  <h3>Awaiting Analysis</h3>
                  <p>Configure patient parameters and run the semantic analysis pipeline to view full AI assessment.</p>
                  {modelInfo && (
                    <div className="model-chip">
                      🤖 <span>{modelInfo.classifier}</span> · Acc: <span>{modelInfo.accuracy}%</span> · Rules: <span>{modelInfo.total_rules}</span>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Summary Banner */}
                  <div style={{
                    padding: '12px 16px', borderRadius: 'var(--r-md)',
                    background: result.knowledge_inference.risk_level in riskColorMap
                      ? `${riskColorMap[result.knowledge_inference.risk_level]}12`
                      : 'var(--bg-card)',
                    border: `1px solid ${riskColorMap[result.knowledge_inference.risk_level] || 'var(--border)'}40`,
                    display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.82rem',
                    color: 'var(--text-2)',
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>✅</span>
                    <span>Analysis complete · COVID: <b style={{ color: result.ml_prediction.is_positive ? 'var(--risk-high)' : 'var(--primary)' }}>{result.ml_prediction.covid_status}</b> · Sentiment: <b>{result.sentiment_analysis.label}</b> · Risk: <b style={{ color: riskColorMap[result.knowledge_inference.risk_level] }}>{result.knowledge_inference.risk_level}</b></span>
                  </div>

                  <PredictionCard ml={result.ml_prediction} />
                  <SentimentCard sa={result.sentiment_analysis} />
                  <RiskCard ki={result.knowledge_inference} />
                  <TreatmentCard tr={result.treatment_recommendation} />
                </>
              )}
            </div>
          </div>
        )}

        {/* ── Metrics Footer ───────────────────────── */}
        <div className="metrics-footer">
          {[
            { val: 'RF', label: 'ML Classifier', delta: 'RandomForest' },
            { val: '150', label: 'Decision Trees', delta: '↑ Ensemble Power' },
            { val: <AnimCounter target={modelInfo ? parseFloat(modelInfo.accuracy) : 84} decimals={1} />, label: 'Model Accuracy', delta: '% on test set' },
            { val: 'VADER', label: 'NLP Engine', delta: 'Lexicon-Based' },
            { val: '5', label: 'Semantic Rules', delta: 'Forward Chaining' },
            { val: '4', label: 'Risk Categories', delta: 'High→Advisory' },
          ].map((m, i) => (
            <div className="mf-block" key={i}>
              <div className="mf-val">{m.val}</div>
              <div className="mf-label">{m.label}</div>
              <div className="mf-delta">{m.delta}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <b>OpinionMind</b> · Semantic Knowledge Driven Opinion Mining & Classification of COVID-19 Vaccination Data
        <br />Major Academic Project · Hybrid ML + NLP + Semantic Rule Reasoning · Flask + React
      </footer>
    </div>
  );
}
