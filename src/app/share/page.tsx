'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Breadcrumb, FlowCard, Chips } from '../ui';

const cats = ['System Design', 'Python', 'Docker', 'DSA', '+ Other'];
const levels = ['Nothing at all', 'Basics', 'Medium', 'Experienced'];
const languages = ['English', 'Tamil', 'Hindi', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi', 'Urdu', 'Other'];

type Resource = {
  type: string;
  title: string;
  links: string[];
  language: string;
  cost: string;
  tags: string[];
};

export default function Share() {
  const r = useRouter();
  const [s, setS] = useState(1);
  const [cat, setCat] = useState('');
  const [other, setOther] = useState('');
  const [level, setLevel] = useState('');
  const [reason, setReason] = useState('');
  const [resources, setResources] = useState<Resource[]>([]);
  const [roadmap, setRoadmap] = useState('');
  const [duration, setDuration] = useState('');
  const [unit, setUnit] = useState('Days');
  const [ready, setReady] = useState('');
  const [extra, setExtra] = useState('');
  const [roadmapImage, setRoadmapImage] = useState<string | null>(null);
  const [extraReason, setExtraReason] = useState('');
  const [worked, setWorked] = useState('');
  const [wish, setWish] = useState('');
  const [recommend, setRecommend] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  const [profileId, setProfileId] = useState('');
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && r.push('/');
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, [r]);

  const chosen = cat === '+ Other' ? other : cat;

  const add = () => setResources(x => [...x, { type: 'YouTube video/channel', title: '', links: [''], language: 'English', cost: 'Free', tags: [] }]);

  const update = (i: number, k: keyof Resource, v: string | string[]) =>
    setResources(a => a.map((x, n) => n === i ? { ...x, [k]: v } : x));

  const go = () => {
  let e = '';
  if (s === 1 && !chosen) e = 'Please select or type a category';
  if (s === 1 && !email) e = 'Please enter your email';
  if (s === 1 && !profileId) e = 'Please verify your email (click Verify button)';
  if (s === 2 && !level) e = 'Please select your starting level';
  if (s === 3 && resources.length === 0 && !roadmap) e = 'Please add at least one resource or roadmap';
  if (s === 3 && resources.some(x => !x.title || !x.links.some(Boolean))) e = 'Every resource needs a title and at least one link';
  if (s === 4 && (!duration || !ready || (ready === 'no' && !extra))) e = 'Please complete your time and readiness details';
  if (s === 5 && (!worked || !recommend)) e = 'Please share what worked and select a recommendation';
  if (e) { setError(e); return; }
  setError('');
  
  if (s === 6) {
    saveStory();
  } else {
    setS(x => x + 1);
  }
};
  const fetchProfile = async () => {
    if (!email) { setError('Please enter your email first'); return; }
    setError('');
    try {
      const res = await fetch(`/api/profile-by-email?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.profile) {
        setProfileId(data.profile.id);
        setProfileName(data.profile.name);
      } else {
        setError('Profile not found. Please create a profile first at /profile');
      }
    } catch (err) {
      setError('Failed to fetch profile');
    }
  };
  

  const saveStory = async () => {
  try {
    const response = await fetch("/api/stories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: chosen,
        profileId: profileId,
        email: email,
        startingLevel: level,
        reason: reason || null,
        resources: resources.map(r => ({
          type: r.type,
          customType: r.type === 'Other' ? '' : null,
          title: r.title,
          links: r.links.filter(Boolean),
          cost: r.cost,
          language: r.language,
          tags: r.tags,
        })),
        roadmap: roadmap ? {
          title: roadmap,
          steps: [{ type: 'text', content: 'Roadmap steps attached', isBulleted: false }, ...(roadmapImage ? [{ type: 'image' as const, content: roadmapImage, isBulleted: false }] : [])],
        } : null,
        durationValue: parseInt(duration) || 0,
        durationUnit: unit,
        feltReady: ready,
        extraTimeValue: ready === 'no' ? (parseInt(extra) || null) : null,
        extraTimeUnit: ready === 'no' ? unit : null,
        extraTimeReason: extraReason || null,
        whatWorked: worked,
        wishIKnew: wish || null,
        beginnerFriendly: recommend,
      }),
    });

    const result = await response.json();

    if (result.success) {
      setDone(true);
    } else {
      setError("Failed to save: " + result.error);
    }
  } catch (err) {
    setError("Network error. Please try again.");
    console.error(err);
  }
};

  const actions = (back?: number) => (
    <div className="actions">
      <button className="btn ghost" disabled={!back} onClick={() => back && setS(back)}>← Back</button>
      <button className="btn" onClick={go}>{s === 6 ? 'Submit My Story' : 'Continue →'}</button>
      <button className="btn ghost" onClick={() => r.push('/')}>🏠 Home</button>
    </div>
  );

  if (done) return (
    <main className="shell">
      <div className="flow">
        <div className="notice">Your story is shared. Thank you for making someone else's start easier.</div>
        <button className="btn" onClick={() => r.push('/flow')}>See a matched path →</button>
      </div>
    </main>
  );

  return (
    <>
      <Breadcrumb name="Share Story" step={s} total={6} onRestart={() => setS(1)} />
      <FlowCard step={s} total={6}>
          {s === 1 && <>
          <h1>What did you learn?</h1>
          
          {/* Email + Profile Link */}
          <div className="field" style={{ marginBottom: '20px' }}>
            <label>Your Email * <span className="muted">(links to your profile)</span></label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="email" 
                value={email} 
                onChange={e => { setEmail(e.target.value); setProfileId(''); setProfileName(''); }} 
                placeholder="you@example.com" 
                style={{ flex: 1 }}
              />
              <button type="button" className="btn secondary" onClick={fetchProfile} disabled={!email}>
                Verify
              </button>
            </div>
            {profileName && <p style={{ color: 'var(--accent)', fontSize: '13px', marginTop: '4px' }}>✓ {profileName}</p>}
          </div>

          <Chips items={cats} value={cat} onChange={setCat} />
          {cat === '+ Other' && <div className="field">
            <input value={other} onChange={e => setOther(e.target.value)} placeholder="Type your topic..." />
          </div>}
          {error && <div className="error">{error}</div>}
          {actions()}
        </>}

        {s === 2 && <>
          <h1>When you started, how much did you know?</h1>
          <div className="options">
            {levels.map(x => <button key={x} className={'option ' + (level === x ? 'selected' : '')} onClick={() => setLevel(x)}>◯ {x}</button>)}
          </div>
          <div className="field">
            <label>Why were you learning this? <span className="muted">(optional)</span></label>
            <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="I had an interview coming up..." />
          </div>
          {error && <div className="error">{error}</div>}
          {actions(1)}
        </>}

        {s === 3 && <>
          <h1>What actually helped you get there?</h1>
          <p className="muted">Add every resource that mattered.</p>
          {resources.map((x, i) => (
            <div className="resource" key={i}>
              <b>RESOURCE #{i + 1}</b>
              <div className="field">
                <label>Type</label>
                <select value={x.type} onChange={e => update(i, 'type', e.target.value)}>
                  {['YouTube video/channel', 'Free online course', 'Paid course', 'Roadmap/guide', 'Blog/article', 'Book/e-book', 'Official documentation', 'GitHub repo/project', 'Discord/community/forum', 'Podcast', 'Other'].map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
              {x.type === 'Other' && <div className="field"><input placeholder="Custom resource type" /></div>}
              <div className="field">
                <label>Title</label>
                <input value={x.title} onChange={e => update(i, 'title', e.target.value)} placeholder="Resource title" />
              </div>
              <div className="field">
                <label>Links</label>
                {x.links.map((l, j) => <input key={j} value={l} onChange={e => update(i, 'links', x.links.map((z, n) => n === j ? e.target.value : z))} placeholder="https://" />)}
                <button className="btn ghost" onClick={() => update(i, 'links', [...x.links, ''])}>+ Add another link</button>
              </div>
              <div className="row">
                <div className="field">
                  <label>Cost</label>
                  <select value={x.cost} onChange={e => update(i, 'cost', e.target.value)}><option>Free</option><option>Paid</option></select>
                </div>
                <div className="field">
                  <label>Language</label>
                  <select value={x.language} onChange={e => update(i, 'language', e.target.value)}>{languages.map(y => <option key={y}>{y}</option>)}</select>
                </div>
              </div>
              <Chips items={['Beginner', 'Basics', 'Medium', 'Experienced', 'Watching', 'Reading', 'Hands-on', 'Structured', 'In a hurry', 'Going deep']} value="" onChange={v => update(i, 'tags', x.tags.includes(v) ? x.tags.filter(t => t !== v) : [...x.tags, v])} />
            </div>
          ))}
          <button className="btn secondary" onClick={add}>+ Add another resource</button>
          <button className="btn ghost" onClick={() => setRoadmap(x => x ? '' : 'My learning roadmap')} style={{ marginLeft: 8 }}>+ Add a roadmap</button>
          {roadmap && <div className="resource">
            <b>ROADMAP BUILDER</b>
            <div className="field"><label>Roadmap title</label><input value={roadmap} onChange={e => setRoadmap(e.target.value)} /></div>
            <div className="field"><label>Steps</label><textarea placeholder="Add steps, order, and what to skip." /></div>
            <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onloadend = () => setRoadmapImage(r.result as string); r.readAsDataURL(f); } }} />{roadmapImage && <img src={roadmapImage} style={{maxWidth:'100%',maxHeight:'200px',borderRadius:'8px',marginTop:'12px',border:'1px solid var(--border)'}} />}
            <button className="btn secondary" onClick={() => { setRoadmap(''); setRoadmapImage(null); }}>Remove Roadmap</button>
          </div>}
          {error && <div className="error">{error}</div>}
          {actions(2)}
        </>}

        {s === 4 && <>
          <h1>How long did it actually take you?</h1>
          <div className="row">
            <div className="field"><label>To finish</label><input type="number" value={duration} onChange={e => setDuration(e.target.value)} /></div>
            <div className="field"><label>Unit</label><select value={unit} onChange={e => setUnit(e.target.value)}><option>Days</option><option>Weeks</option><option>Months</option></select></div>
          </div>
          <div className="options">
            <button onClick={() => setReady('yes')} className={'option ' + (ready === 'yes' ? 'selected' : '')}>◯ Yes — I felt confident</button>
            <button onClick={() => setReady('no')} className={'option ' + (ready === 'no' ? 'selected' : '')}>◯ No — it took longer</button>
          </div>
          {ready === 'no' && (
            <>
            <div className="field"><label>How much longer to feel ready?</label><input type="number" value={extra} onChange={e => setExtra(e.target.value)} /></div>
            <div className="field"><label>What took the extra time?</label><textarea value={extraReason} onChange={e => setExtraReason(e.target.value)} placeholder="e.g., had to learn prerequisites first..." /></div>
            </>
          )}
          {error && <div className="error">{error}</div>}
          {actions(3)}
        </>}

        {s === 5 && <>
          <h1>Tell it like it happened.</h1>
          <div className="field">
            <label>What worked, what didn't?</label>
            <textarea value={worked} onChange={e => setWorked(e.target.value)} placeholder="Be honest. This is what helps the next person." />
          </div>
          <div className="field">
            <label>What do you wish you knew? <span className="muted">(optional)</span></label>
            <textarea value={wish} onChange={e => setWish(e.target.value)} placeholder="Optional — but often the most useful part." />
          </div>
          <div className="options">
            <button className={'option ' + (recommend === 'yes' ? 'selected' : '')} onClick={() => setRecommend('yes')}>◯ Yes, it's beginner-friendly</button>
            <button className={'option ' + (recommend === 'no' ? 'selected' : '')} onClick={() => setRecommend('no')}>◯ No, needs comfort with self-study</button>
          </div>
          {error && <div className="error">{error}</div>}
          {actions(4)}
        </>}

        {s === 6 && <>
          <h1>Here's your story</h1>
          <div className="card" style={{ background: 'var(--cream-warm)', border: '1px solid var(--border)', padding: '28px' }}>
            {/* Contributor */}
            <div className="card" style={{ background: 'white', marginBottom: '18px', padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-soft)', display: 'grid', placeItems: 'center', fontWeight: '700', color: 'var(--accent)', fontFamily: 'Newsreader,serif' }}>{(profileName || email || 'A').charAt(0).toUpperCase()}</div>
                <div>
                  <b style={{ fontSize: '16px', display: 'block' }}>{profileName || email.split('@')[0] || 'Anonymous'} · {chosen}</b>
                  <span style={{ color: 'var(--ink-faint)', fontSize: '13px' }}>Started: {level}</span>
                </div>
              </div>
            </div>

            {/* Resources */}
            {resources.length > 0 && <div style={{ marginBottom: '18px' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-faint)', fontWeight: '700', marginBottom: '12px' }}>📚 Resources Used ({resources.length})</p>
              {resources.map((x, i) => (
                <div key={i} className="card" style={{ background: 'white', marginBottom: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span style={{ background: 'var(--accent)', color: 'white', borderRadius: '6px', padding: '2px 8px', fontSize: '12px', fontWeight: '700' }}>#{i + 1}</span>
                    <b style={{ fontSize: '15px' }}>{x.title || 'Untitled'}</b>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--ink-light)', marginBottom: '8px' }}>{x.type} · {x.cost} · {x.language}</p>
                  {x.links.filter(Boolean).length > 0 && <div style={{ marginBottom: '10px' }}>
                    <p style={{ fontSize: '12px', color: 'var(--ink-faint)', marginBottom: '4px' }}>Links:</p>
                    {x.links.filter(Boolean).map((l, j) => <p key={j} style={{ fontSize: '13px', color: 'var(--accent)', margin: '2px 0', wordBreak: 'break-all' }}>• {l}</p>)}
                  </div>}
                  {x.tags.length > 0 && <p style={{ fontSize: '13px', color: 'var(--ink-light)' }}><span style={{ color: 'var(--ink-faint)' }}>Best for:</span> {x.tags.join(', ')}</p>}
                </div>
              ))}
            </div>}

            {/* Roadmap */}
            {roadmap && <div className="card" style={{ background: 'white', marginBottom: '18px', padding: '18px' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-faint)', fontWeight: '700', marginBottom: '10px' }}>🗺 Roadmap</p>
              <b style={{ fontSize: '14px', display: 'block', marginBottom: '8px' }}>{roadmap}</b>
              {roadmapImage && <img src={roadmapImage} style={{maxWidth:'100%',maxHeight:'200px',borderRadius:'8px',marginTop:'8px',border:'1px solid var(--border)'}} />}
              <p style={{ fontSize: '13px', color: 'var(--ink-light)' }}>Roadmap steps attached</p>
            </div>}

            {/* Time */}
            <div className="card" style={{ background: 'white', marginBottom: '18px', padding: '18px' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-faint)', fontWeight: '700', marginBottom: '10px' }}>⏱ Time Taken</p>
              <p style={{ fontSize: '14px', marginBottom: '4px' }}>Finished the resource: <b>{duration} {unit}</b></p>
              <p style={{ fontSize: '14px' }}>Felt ready: <b>{ready === 'yes' ? 'When finished' : `${extra} ${unit} extra`}</b></p>
              {ready === 'no' && extra && <p style={{ fontSize: '13px', color: 'var(--ink-light)', marginTop: '4px' }}>Extra time needed: {extra} {unit}</p>}
              {ready === 'no' && extraReason && <p style={{ fontSize: '13px', color: 'var(--ink-light)', marginTop: '4px' }}>Why: {extraReason}</p>}
            </div>

            {/* Reflection */}
            <div className="card" style={{ background: 'white', padding: '18px' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-faint)', fontWeight: '700', marginBottom: '10px' }}>📝 Reflection</p>
              <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '12px' }}>
                <span style={{ color: 'var(--ink-faint)' }}>What worked & what didn't:</span><br />
                <em style={{ color: 'var(--ink)' }}>"{worked}"</em>
              </p>
              <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '12px' }}>
                <span style={{ color: 'var(--ink-faint)' }}>💡 What I wish I knew:</span> {wish ? <em>"{wish}"</em> : <span style={{ color: 'var(--ink-faint)' }}>Not shared</span>}
              </p>
              <p style={{ fontSize: '14px' }}>
                <span style={{ color: 'var(--ink-faint)' }}>👍 Beginner-friendly:</span> <b>{recommend === 'yes' ? 'Yes' : 'No'}</b>
              </p>
            </div>
          </div>
          <div className="actions">
            <button className="btn ghost" onClick={() => setS(5)}>← Back</button>
            <button className="btn" onClick={saveStory}>Submit My Story</button>
            <button className="btn ghost" onClick={() => r.push('/')}>🏠 Home</button>
          </div>
        </>}
      </FlowCard>
    </>
  );
}