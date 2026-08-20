export default function App() {
  return (
    <main className="shell">
      <nav className="navigation" aria-label="Primary navigation">
        <span className="wordmark">RideNow</span>
        <span className="status">Foundation online</span>
      </nav>
      <section className="welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">Move with clarity</p>
        <h1 id="welcome-title">Your next ride starts here.</h1>
        <p className="intro">
          The RideNow workspace is ready for the booking experience.
        </p>
      </section>
    </main>
  );
}
