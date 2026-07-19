"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

export default function EditStory({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [cat, setCat] = useState('');
  const [other, setOther] = useState('');
  const [level, setLevel] = useState('');
  const [reason, setReason] = useState('');
  const [resources, setResources] = useState<Resource[]>([]);
    const [roadmapTitle, setRoadmapTitle] = useState('');
  const [roadmapSteps, setRoadmapSteps] = useState<any[]>([]);
  const [duration, setDuration] = useState('');
  const [unit, setUnit] = useState('Days');
  const [ready, setReady] = useState('');
  const [extra, setExtra] = useState('');
  const [extraReason, setExtraReason] = useState('');
  const [worked, setWorked] = useState('');
  const [wish, setWish] = useState('');
  const [recommend, setRecommend] = useState('');

  useEffect(() => {
    fetch(`/api/stories/${params.id}`)
      .then(r => r.json())
      .then(data => {
        setStory(data);
        // Populate form states
        setCat(data.category);
        if (!cats.includes(data.category)) {
          setCat('+ Other');
          setOther(data.category);
        }
        setLevel(data.starting_level);
        setReason(data.reason || '');
        setResources(data.resources || []);
        setDuration(String(data.duration_value));
        setUnit(data.duration_unit);
        setReady(data.felt_ready);
        setExtra(data.extra_time_value ? String(data.extra_time_value) : '');
        setExtraReason(data.extra_time_reason || '');
        setWorked(data.what_worked);
        setWish(data.wish_i_knew || '');
        setRecommend(data.beginner_friendly);
        if (data.roadmaps?.[0]) {
          setRoadmapTitle(data.roadmaps[0].title || '');
          setRoadmapSteps(data.roadmaps[0].roadmap_steps || []);
        }
        setLoading(false);
      });
  }, [params.id]);

  const chosen = cat === '+ Other' ? other : cat;

  const addResource = () => setResources(x => [...x, { 
    type: 'YouTube video/channel', 
    title: '', 
    links: [''], 
    language: 'English', 
    cost: 'Free', 
    tags: [] 
  }]);

  const updateResource = (i: number, k: keyof Resource, v: string | string[]) =>
    setResources(a => a.map((x, n) => n === i ? { ...x, [k]: v } : x));
 
  const removeResource = (i: number) =>
    setResources(a => a.filter((_, n) => n !== i));

  
  const addStep = (type: 'text' | 'image') => 
    setRoadmapSteps(s => [...s, { step_type: type, content: '', order_index: s.length }]);

  const updateStep = (i: number, content: string) =>
    setRoadmapSteps(s => s.map((x, n) => n === i ? { ...x, content } : x));

  const removeStep = (i: number) =>
    setRoadmapSteps(s => s.filter((_, n) => n !== i).map((x, n) => ({ ...x, order_index: n })));
  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/stories/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: chosen,
          starting_level: level,
          reason: reason || null,
          duration_value: parseInt(duration) || 0,
          duration_unit: unit,
          felt_ready: ready,
          extra_time_value: ready === 'no' ? (parseInt(extra) || null) : null,
          extra_time_unit: ready === 'no' ? unit : null,
          extra_time_reason: ready === 'no' ? (extraReason || null) : null,
          what_worked: worked,
          wish_i_knew: wish || null,
          beginner_friendly: recommend,
          resources,
          roadmap_title: roadmapTitle,
          roadmap_steps: roadmapSteps.map((s, i) => ({ ...s, step_order: i })),
        }),
      });

      if (res.ok) {
        alert("Updated successfully!");
        router.push(`/contributions/${params.id}`);
      } else {
        alert("Error updating");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="shell"><p>Loading...</p></main>;
  if (!story) return <main className="shell"><p>Story not found</p></main>;

  return (
    <main className="shell">
      <div className="eyebrow">Edit Your Story</div>
      <h1>{chosen}</h1>

      {/* Card 1: Category */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>What did you learn?</h2>
        <div className="chipset" style={{ marginTop: "10px" }}>
          {cats.map(c => (
            <button
              key={c}
              className={`pill ${cat === c ? 'selected' : ''}`}
              onClick={() => setCat(c)}
              style={{
                background: cat === c ? 'var(--accent)' : 'var(--cream-warm)',
                color: cat === c ? 'white' : 'var(--ink)',
                border: cat === c ? 'none' : '1px solid var(--border)',
                borderRadius: '20px',
                padding: '6px 14px',
                margin: '4px',
                cursor: 'pointer'
              }}
            >
              {c}
            </button>
          ))}
        </div>
        {cat === '+ Other' && (
          <div className="field" style={{ marginTop: "12px" }}>
            <input 
              value={other} 
              onChange={e => setOther(e.target.value)} 
              placeholder="Type your topic..." 
            />
          </div>
        )}
      </div>

      {/* Card 2: Starting Point */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>When you started, how much did you know?</h2>
        <div className="options" style={{ marginTop: "12px" }}>
          {levels.map(x => (
            <button 
              key={x} 
              className={`option ${level === x ? 'selected' : ''}`}
              onClick={() => setLevel(x)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '12px 16px',
                margin: '4px 0',
                borderRadius: '8px',
                border: level === x ? '2px solid var(--accent)' : '1px solid var(--border)',
                background: level === x ? 'var(--accent-soft)' : 'white',
                cursor: 'pointer'
              }}
            >
              ◯ {x}
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: "16px" }}>
          <label>Why were you learning this? <span className="muted">(optional)</span></label>
          <textarea 
            value={reason} 
            onChange={e => setReason(e.target.value)} 
            placeholder="I had an interview coming up..."
          />
        </div>
      </div>

      {/* Card 3: Resources */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>What actually helped you get there?</h2>
        <p className="muted">Add every resource that mattered.</p>
        {resources.map((r, i) => (
          <div key={i} className="resource" style={{ 
            border: '1px solid var(--border)', 
            borderRadius: '8px', 
            padding: '16px', 
            marginTop: '12px' 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <b>RESOURCE #{i + 1}</b>
              <button 
                className="btn ghost" 
                onClick={() => removeResource(i)}
                style={{ fontSize: '12px', padding: '4px 10px' }}
              >
                Remove
              </button>
            </div>
            <div className="field">
              <label>Type</label>
              <select value={r.type} onChange={e => updateResource(i, 'type', e.target.value)}>
                {['YouTube video/channel', 'Free online course', 'Paid course', 'Roadmap/guide', 'Blog/article', 'Book/e-book', 'Official documentation', 'GitHub repo/project', 'Discord/community/forum', 'Podcast', 'Other'].map(y => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Title</label>
              <input value={r.title} onChange={e => updateResource(i, 'title', e.target.value)} placeholder="Resource title" />
            </div>
            <div className="field">
              <label>Links</label>
              {r.links.map((l, j) => (
                <input 
                  key={j} 
                  value={l} 
                  onChange={e => updateResource(i, 'links', r.links.map((z, n) => n === j ? e.target.value : z))} 
                  placeholder="https://" 
                />
              ))}
              <button className="btn ghost" onClick={() => updateResource(i, 'links', [...r.links, ''])}>+ Add another link</button>
            </div>
            <div className="row">
              <div className="field">
                <label>Cost</label>
                <select value={r.cost} onChange={e => updateResource(i, 'cost', e.target.value)}>
                  <option>Free</option>
                  <option>Paid</option>
                </select>
              </div>
              <div className="field">
                <label>Language</label>
                <select value={r.language} onChange={e => updateResource(i, 'language', e.target.value)}>
                  {languages.map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
            </div>
          </div>
        ))}
        <button className="btn secondary" onClick={addResource} style={{ marginTop: "12px" }}>+ Add another resource</button>
      </div>

      {/* Card 4: Roadmap Builder */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>ROADMAP BUILDER</h2>
        <div className="field" style={{ marginTop: "12px" }}>
          <label>Roadmap title</label>
          <input 
            value={roadmapTitle} 
            onChange={e => setRoadmapTitle(e.target.value)} 
            placeholder="My learning roadmap"
          />
        </div>
        
        {roadmapSteps.map((step, i) => (
          <div key={i} style={{ 
            border: '1px solid var(--border)', 
            borderRadius: '8px', 
            padding: '16px', 
            marginTop: '12px' 
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '10px'
            }}>
              <b>Step {i + 1} · {step.step_type.toUpperCase()}</b>
              <button 
                className="btn ghost" 
                onClick={() => removeStep(i)}
                style={{ fontSize: '12px', padding: '4px 10px' }}
              >
                Remove
              </button>
            </div>
            {step.step_type === 'image' ? (
              <div className="field">
                <input 
                  value={step.content} 
                  onChange={e => updateStep(i, e.target.value)} 
                  placeholder="Paste image URL here..."
                />
                {step.content && (
                  <img 
                    src={step.content} 
                    alt={`Step ${i + 1}`} 
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '200px', 
                      marginTop: '8px', 
                      borderRadius: '8px',
                      border: '1px solid var(--border)'
                    }} 
                  />
                )}
              </div>
            ) : (
              <div className="field">
                <textarea 
                  value={step.content} 
                  onChange={e => updateStep(i, e.target.value)} 
                  placeholder="Add steps, order, and what to skip."
                  rows={3}
                />
              </div>
            )}
          </div>
        ))}
        
        <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
          <button className="btn secondary" onClick={() => addStep('text')}>+ Add Text Step</button>
          <button className="btn secondary" onClick={() => addStep('image')}>+ Add Image Step</button>
        </div>
        
        {roadmapSteps.length > 0 && (
          <button 
            className="btn ghost" 
            onClick={() => { setRoadmapTitle(''); setRoadmapSteps([]); }}
            style={{ marginTop: '12px', color: 'var(--accent)' }}
          >
            Remove Roadmap
          </button>
        )}
      </div>


      {/* Card 4: Time */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>How long did it actually take you?</h2>
        <div className="row">
          <div className="field">
            <label>To finish</label>
            <input type="number" value={duration} onChange={e => setDuration(e.target.value)} />
          </div>
          <div className="field">
            <label>Unit</label>
            <select value={unit} onChange={e => setUnit(e.target.value)}>
              <option>Days</option>
              <option>Weeks</option>
              <option>Months</option>
            </select>
          </div>
        </div>
        <div className="options" style={{ marginTop: "12px" }}>
          <button 
            onClick={() => setReady('yes')} 
            className={`option ${ready === 'yes' ? 'selected' : ''}`}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              margin: '4px 0',
              borderRadius: '8px',
              border: ready === 'yes' ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: ready === 'yes' ? 'var(--accent-soft)' : 'white',
              cursor: 'pointer'
            }}
          >
            ◯ Yes — I felt confident
          </button>
          <button 
            onClick={() => setReady('no')} 
            className={`option ${ready === 'no' ? 'selected' : ''}`}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              margin: '4px 0',
              borderRadius: '8px',
              border: ready === 'no' ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: ready === 'no' ? 'var(--accent-soft)' : 'white',
              cursor: 'pointer'
            }}
          >
            ◯ No — it took longer
          </button>
        </div>
        {ready === 'no' && (
          <>
            <div className="field" style={{ marginTop: "12px" }}>
              <label>How much longer to feel ready?</label>
              <input type="number" value={extra} onChange={e => setExtra(e.target.value)} />
            </div>
            <div className="field">
              <label>What took the extra time?</label>
              <textarea 
                value={extraReason} 
                onChange={e => setExtraReason(e.target.value)} 
                placeholder="e.g., had to learn prerequisites first..."
              />
            </div>
          </>
        )}
      </div>

      {/* Card 5: Reflection */}
      <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
        <h2>Tell it like it happened.</h2>
        <div className="field">
          <label>What worked, what didn't?</label>
          <textarea 
            value={worked} 
            onChange={e => setWorked(e.target.value)} 
            placeholder="Be honest. This is what helps the next person." 
          />
        </div>
        <div className="field">
          <label>What do you wish you knew? <span className="muted">(optional)</span></label>
          <textarea 
            value={wish} 
            onChange={e => setWish(e.target.value)} 
            placeholder="Optional — but often the most useful part." 
          />
        </div>
        <div className="options">
          <button 
            className={`option ${recommend === 'yes' ? 'selected' : ''}`} 
            onClick={() => setRecommend('yes')}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              margin: '4px 0',
              borderRadius: '8px',
              border: recommend === 'yes' ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: recommend === 'yes' ? 'var(--accent-soft)' : 'white',
              cursor: 'pointer'
            }}
          >
            ◯ Yes, it's beginner-friendly
          </button>
          <button 
            className={`option ${recommend === 'no' ? 'selected' : ''}`} 
            onClick={() => setRecommend('no')}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              margin: '4px 0',
              borderRadius: '8px',
              border: recommend === 'no' ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: recommend === 'no' ? 'var(--accent-soft)' : 'white',
              cursor: 'pointer'
            }}
          >
            ◯ No, needs comfort with self-study
          </button>
        </div>
      </div>

      {/* Save Actions */}
      <div className="buttons" style={{ marginTop: "24px", marginBottom: "40px" }}>
        <button className="btn ghost" onClick={() => router.push(`/contributions/${params.id}`)}>Cancel</button>
        <button className="btn" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save Changes →"}
        </button>
      </div>
    </main>
  );
}