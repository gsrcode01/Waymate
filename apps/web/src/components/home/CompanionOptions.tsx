import { Arrow, Check } from "./Icons";

export default function CompanionOptions() {
  return (
    <section className="ways-section" id="travel-companions">
      <div className="section-wrap">
        <div className="section-heading split-heading">
          <div><span className="eyebrow section-eyebrow">INTENTIONAL DISCOVERY</span><h2>Two ways to experience Waymate</h2></div>
          <p>Whether you’re sharing the journey or finding your feet at a destination, start with the kind of company you’re looking for.</p>
        </div>
        <div className="way-cards">
          <article className="way-card" id="travel-companion-card">
            <span className="card-icon dark-icon">↗</span><span className="card-kicker">FOR THE JOURNEY</span>
            <h3>Travel companions</h3>
            <p>Find adults with a similar destination, overlapping route, or return trip in mind.</p>
            <ul><li><Check /> Compare plans, dates, and travel style</li><li><Check /> Browse profile details before connecting</li><li><Check /> Make travel arrangements together</li></ul>
            <a className="text-link" href="#how-it-works">Explore travel companions <Arrow /></a>
          </article>
          <article className="way-card" id="destination-locals">
            <span className="card-icon lime-icon">⌖</span><span className="card-kicker">FOR THE DESTINATION</span>
            <h3>Destination locals</h3>
            <p>Meet a local who can share neighborhood favorites and a more personal point of view.</p>
            <ul><li><Check /> Discover local knowledge and interests</li><li><Check /> See languages and availability</li><li><Check /> Discuss plans directly after connecting</li></ul>
            <a className="text-link" href="#how-it-works">Meet a destination local <Arrow /></a>
          </article>
        </div>
      </div>
    </section>
  );
}
