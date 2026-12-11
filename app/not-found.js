export const metadata = { title: 'Page not found | Alchemy Yoga & Meditation Center' };

export default function NotFound() {
  return (
    <main className="notfound" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', background: 'var(--espresso)', color: 'var(--on-dark)', padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 20, justifyItems: 'center' }}>
        <span className="brand__mark" aria-hidden="true" style={{ width: 120, height: 52, color: 'var(--copper-glow)' }} />
        <h1>This page is not here</h1>
        <p style={{ maxWidth: '32em', color: 'var(--on-dark-soft)' }}>The old pages of alchemyyogacenter.com now live on one page: classes, trainings, Recovery, teachers and contact.</p>
        <a className="btn btn--copper" href="/">Go to the home page</a>
      </div>
    </main>
  );
}
