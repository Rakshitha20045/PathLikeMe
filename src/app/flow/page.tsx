'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FlowCard, Chips } from '../ui';

const cats = ['System Design', 'Python', 'Docker', 'DSA', '+ Other'];
const levels = ['Nothing at all', 'Basics', 'Medium', 'Experienced'];

type Mode = 'interview' | 'upskill';

const themes: Record<Mode, {
  primary: string;
  soft: string;
  light: string;
  border: string;
  label: string;
  emoji: string;
  desc: string;
}> = {
  interview: {
    primary: '#7C3AED',
    soft: '#F3E8FF',
    light: '#FAF5FF',
    border: '#C4B5FD',
    label: 'Interview',
    emoji: '🎯',
    desc: 'I need to pass an interview / clear a round'
  },
  upskill: {
    primary: '#059669',
    soft: '#D1FAE5',
    light: '#ECFDF5',
    border: '#6EE7B7',
    label: 'Upskill',
    emoji: '🚀',
    desc: 'I want to actually learn and build something real'
  }
};

// SVG Avatar component
function ModeAvatar({ mode, selected }: { mode: Mode; selected: boolean }) {
  const color = selected ? themes[mode].primary : '#9CA3AF';
  
  if (mode === 'interview') {
    // Focused professional character
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="30" fill={selected ? themes[mode].soft : '#F3F4F6'} stroke={color} strokeWidth="2"/>
        {/* Head */}
        <circle cx="32" cy="26" r="12" fill={color} opacity="0.2"/>
        <circle cx="32" cy="26" r="10" fill={color} opacity="0.3"/>
        {/* Eyes - focused */}
        <circle cx="28" cy="24" r="2" fill={color}/>
        <circle cx="36" cy="24" r="2" fill={color}/>
        {/* Determined mouth */}
        <path d="M28 30 Q32 28 36 30" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
        {/* Briefcase */}
        <rect x="24" y="38" width="16" height="10" rx="2" stroke={color} strokeWidth="2" fill="none"/>
        <path d="M28 38 V34 H36 V38" stroke={color} strokeWidth="2" fill="none"/>
      </svg>
    );
  }
  
  // Upskill - growth mindset character
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="30" fill={selected ? themes[mode].soft : '#F3F4F6'} stroke={color} strokeWidth="2"/>
      {/* Head */}
      <circle cx="32" cy="26" r="12" fill={color} opacity="0.2"/>
      <circle cx="32" cy="26" r="10" fill={color} opacity="0.3"/>
      {/* Eyes - curious */}
      <circle cx="28" cy="24" r="2" fill={color}/>
      <circle cx="36" cy="24" r="2" fill={color}/>
      {/* Curious smile */}
      <path d="M28 30 Q32 33 36 30" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Growth arrow/plant */}
      <path d="M38 42 Q42 35 46 38" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <circle cx="46" cy="38" r="3" fill={color} opacity="0.3"/>
    </svg>
  );
}

export default function Flow() {
  const [s, setS] = useState(1);
  const [mode, setMode] = useState<Mode>('interview');
  const [cat, setCat] = useState('System Design');
  const [customTopic, setCustomTopic] = useState('');
  const [level, setLevel] = useState('Nothing at all');
  const [time, setTime] = useState('A few days — under 1 week');
  const [reason, setReason] = useState('');
  
  const theme = themes[mode];
  const next = () => setS(x => x + 1);

  // Apply theme CSS variables
  const themeStyle = {
    '--accent': theme.primary,
    '--accent-soft': theme.soft,
    '--accent-light': theme.light,
    '--accent-border': theme.border,
  } as React.CSSProperties;

  // Get actual topic (custom text if "+ Other" selected)
  const getTopic = () => cat === '+ Other' ? customTopic.trim() : cat;

  return (
    <main className="shell" style={themeStyle}>
      <FlowCard step={s} total={4}>
        {s === 1 && (
          <>
            <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>What's your goal?</h1>
            <p style={{ textAlign: 'center', color: '#9CA3AF', marginBottom: '32px' }}>
              This changes how we prioritize your path
            </p>
            
            <div style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
              {(Object.keys(themes) as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '20px 24px',
                    borderRadius: '16px',
                    border: mode === m ? `2px solid ${themes[m].primary}` : '2px solid #E5E7EB',
                    background: mode === m ? themes[m].light : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <ModeAvatar mode={m} selected={mode === m} />
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      fontSize: '18px', 
                      fontWeight: '700', 
                      color: mode === m ? themes[m].primary : '#374151',
                      marginBottom: '4px'
                    }}>
                      {themes[m].emoji} {themes[m].label}
                    </div>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>
                      {themes[m].desc}
                    </div>
                  </div>
                  {mode === m && (
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: themes[m].primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: '700'
                    }}>✓</div>
                  )}
                </button>
              ))}
            </div>
            
            <div className="actions" style={{ marginTop: '32px' }}>
              <span />
              <button 
                className="btn" 
                onClick={next}
                style={{ background: theme.primary }}
              >
                Continue →
              </button>
            </div>
          </>
        )}

        {s === 2 && (
          <>
            <h1>What do you want to learn?</h1>
            <Chips items={cats} value={cat} onChange={setCat} />
            
            {/* Custom topic input when "+ Other" is selected */}
            {cat === '+ Other' && (
              <div className="field" style={{ marginTop: '16px' }}>
                <label>Type your topic</label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Rust, Kubernetes, Flutter..."
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '2px solid var(--accent-border)',
                    fontSize: '16px',
                    outline: 'none',
                  }}
                  autoFocus
                />
              </div>
            )}
            
            <div className="actions">
              <button className="btn ghost" onClick={() => setS(1)}>← Back</button>
              <button 
                className="btn" 
                onClick={next} 
                style={{ background: theme.primary }}
                disabled={cat === '+ Other' && !customTopic.trim()}
              >
                Continue →
              </button>
            </div>
          </>
        )}

        {s === 3 && (
          <>
            <h1>When you started, how much did you know?</h1>
            <div className="options">
              {levels.map(x => (
                <button 
                  key={x} 
                  className={'option ' + (x === level ? 'selected' : '')} 
                  onClick={() => setLevel(x)}
                  style={x === level ? { borderColor: theme.primary, background: theme.soft } : {}}
                >
                  ◯ &nbsp;{x}
                </button>
              ))}
            </div>
            <div className="field">
              <label>Why were you learning this?</label>
              <textarea 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="I had an interview coming up in 2 weeks and panicked..." 
              />
            </div>
            <div className="actions">
              <button className="btn ghost" onClick={() => setS(2)}>← Back</button>
              <button className="btn" onClick={next} style={{ background: theme.primary }}>Continue →</button>
            </div>
          </>
        )}

        {s === 4 && (
          <>
            <h1>How much time do you have?</h1>
            <div className="options">
              {['A few days — under 1 week', '1–2 weeks', '1 month or more'].map(x => (
                <button 
                  key={x} 
                  className={'option ' + (x === time ? 'selected' : '')} 
                  onClick={() => setTime(x)}
                  style={x === time ? { borderColor: theme.primary, background: theme.soft } : {}}
                >
                  ◯ &nbsp;{x}
                </button>
              ))}
            </div>
            <div className="actions">
              <button className="btn ghost" onClick={() => setS(3)}>← Back</button>
              <button 
                className="btn" 
                onClick={() => {
                  const topic = getTopic();
                  if (!topic) return;
                  const params = new URLSearchParams({
                    topic,
                    level,
                    time,
                    mode,
                    reason: reason || '',
                  });
                  window.location.href = `/results?${params.toString()}`;
                }} 
                style={{ background: theme.primary }}
              >
                Find my path →
              </button>
            </div>
          </>
        )}
      </FlowCard>
    </main>
  );
}