import { useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const rideTypes = [
  { id: "standard", name: "Ride", detail: "Affordable everyday rides", price: "From $8.50" },
  { id: "comfort", name: "Comfort", detail: "Extra legroom, top-rated drivers", price: "From $11.48" },
  { id: "xl", name: "XL", detail: "Room for groups and luggage", price: "From $14.03" },
];

export default function App() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [rideType, setRideType] = useState("standard");
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selected = useMemo(() => rideTypes.find((item) => item.id === rideType), [rideType]);

  async function bookRide(event) {
    event.preventDefault();
    setError("");
    if (!pickup.trim() || !destination.trim()) {
      setError("Add a pickup and destination to continue.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/rides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickup, destination, ride_type: rideType }),
      });
      if (!response.ok) throw new Error("booking");
      setRide(await response.json());
    } catch {
      setError("We couldn't connect to RideNow. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <nav className="navigation" aria-label="Primary navigation">
        <a className="wordmark" href="/">Ride<span>Now</span></a>
        <div className="nav-actions"><span className="service-status"><i /> Service online</span><button className="profile-button" type="button" aria-label="Open profile">JD</button></div>
      </nav>
      <section className="hero-layout">
        <div className="hero-copy"><p className="eyebrow">City travel, made simple</p><h1>Go where you need to.<br /><em>Feel good getting there.</em></h1><p className="intro">Reliable rides, clear pricing, and a better way to move through your day.</p><div className="route-line"><span className="route-dot pickup-dot" /><span /><span className="route-dot destination-dot" /></div></div>
        <form className="booking-card" onSubmit={bookRide}>
          <div className="card-heading"><div><p className="card-kicker">Book a ride</p><h2>Where to?</h2></div><span className="booking-number">01</span></div>
          <div className="field-stack"><label><span>Pickup</span><input value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="Current location" /></label><label><span>Destination</span><input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Where are you going?" /></label></div>
          <div className="ride-options"><p className="field-label">Choose your ride</p><div className="options-grid">{rideTypes.map((item) => <button key={item.id} type="button" className={`ride-option ${rideType === item.id ? "selected" : ""}`} onClick={() => setRideType(item.id)}><strong>{item.name}</strong><small>{item.detail}</small><b>{item.price}</b></button>)}</div></div>
          {error && <p className="error-message" role="alert">{error}</p>}
          {ride ? <div className="confirmation" role="status"><span className="checkmark">✓</span><div><strong>Ride confirmed</strong><p>Driver arriving in {ride.eta_minutes} min · ${Number(ride.estimated_fare).toFixed(2)}</p></div><button type="button" onClick={() => setRide(null)}>New ride</button></div> : <button className="submit-button" type="submit" disabled={loading}>{loading ? "Finding your ride…" : `Book ${selected.name} · ${selected.price.replace("From ", "")}`}<span>→</span></button>}
          <p className="secure-note">No payment required until your ride is complete.</p>
        </form>
      </section>
      <footer><span>RideNow / Move with clarity</span><span>Available in 42 cities</span></footer>
    </main>
  );
}
