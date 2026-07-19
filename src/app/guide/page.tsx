import Link from 'next/link';
import Image from 'next/image';

export default function Guide() {
  const faqs = [
    ['Is this free?', 'Yes. Reading paths and sharing your honest story are free.'],
    ['How is this different from course reviews?', 'Reviews average opinions. We preserve the starting point, time available, and the detours that shaped a real journey.'],
    ['Who can share a story?', 'Anyone who has learned something and can describe the path honestly.'],
    ['Can I share anonymously?', 'Yes — choose an alias when you share.'],
  ];

  return (
    <main className="shell" style={{ maxWidth: 820 }}>
      <div className="eyebrow">Guide</div>
      <h1 className="section-title">How to use PathLikeMe</h1>
      <p className="muted">Real stories from people who started where you are — less guessing, more useful context.</p>

      {/* Step 1 */}
      <section className="grid three" style={{ marginTop: 36 }}>
        <div className="card">
          <div className="eyebrow">Step 1</div>
          <h3>Find Your Path</h3>
          <p className="muted">Tell us how you feel, what you want to learn, where you're starting, and your time.</p>
        </div>
        <div className="card">
          <div className="eyebrow">Step 2</div>
          <h3>Get Matched</h3>
          <p className="muted">We find people in the same situation and synthesize their experience.</p>
        </div>
        <div className="card">
          <div className="eyebrow">Step 3</div>
          <h3>Follow & Share</h3>
          <p className="muted">Use the timeline, avoid their friction points, then share your own path.</p>
        </div>
      </section>

      {/* Find My Path screenshots */}
      <section style={{ marginTop: 44 }}>
        <h2 style={{ marginBottom: 16 }}>Find My Path</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <Image
              src="/images/guide/findmypath.png"
              alt="Find My Path - Goal selection"
              width={820}
              height={460}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <Image
              src="/images/guide/findmypath1.png"
              alt="Find My Path - Topic selection"
              width={820}
              height={460}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <Image
              src="/images/guide/findmypath2.png"
              alt="Find My Path - Time and details"
              width={820}
              height={460}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
        </div>
      </section>

      {/* Homepage */}
      <section style={{ marginTop: 44 }}>
        <h2 style={{ marginBottom: 16 }}>Homepage</h2>
        <p className="muted" style={{ marginBottom: 20 }}>Discover real learning paths from real people.</p>
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <Image
            src="/images/guide/Homepage.png"
            alt="PathLikeMe Homepage"
            width={820}
            height={460}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </section>

      {/* Story Details */}
      <section style={{ marginTop: 44 }}>
        <h2 style={{ marginBottom: 16 }}>Story Details</h2>
        <p className="muted" style={{ marginBottom: 20 }}>Dive deep into someone's full journey — resources, roadmap, and lessons learned.</p>
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <Image
            src="/images/guide/storydetails.png"
            alt="Story Details page"
            width={820}
            height={460}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </section>

      {/* My Contributions */}
      <section style={{ marginTop: 44, marginBottom: 44 }}>
        <h2 style={{ marginBottom: 16 }}>My Contributions</h2>
        <p className="muted" style={{ marginBottom: 20 }}>Track your shared stories and see your impact on the community.</p>
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <Image
            src="/images/guide/Contributions.png"
            alt="My Contributions dashboard"
            width={820}
            height={460}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" style={{ marginTop: 44 }}>
        <h2>Questions, answered</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>
              <button>
                {q}
                <span>+</span>
              </button>
            </summary>
            <p className="muted">{a}</p>
          </details>
        ))}
      </section>

      <Link href="/flow" className="btn" style={{ marginTop: 32 }}>
        Ready to find your path? →
      </Link>
    </main>
  );
}