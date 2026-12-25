import { Arrow } from "./Icons";

export default function Hero() {
  return (
    <section className="hero section-wrap" id="top">
      <div className="hero-copy">
        <span className="eyebrow dark-pill"><span className="eyebrow-dot" /> A better way to travel together</span>
        <span className="eyebrow light-pill">Adults-only travel discovery · 18+</span>
        <h1>Find someone<br />going <em>your way.</em></h1>
        <p className="hero-description">Meet verified travelers with plans like yours, or connect with a local who can help you feel at home somewhere new.</p>
        <div className="search-card" aria-label="Explore travel companions">
          <div className="search-tabs"><a className="active" href="#travel-companions">Find a travel companion</a><a href="#destination-locals">Meet a local</a></div>
          <div className="search-fields">
            <div className="field"><span className="field-label">FROM</span><span className="field-value"><span className="field-symbol">↗</span> Your starting area</span></div>
            <div className="field"><span className="field-label">TO</span><span className="field-value"><span className="field-symbol">◎</span> Where are you headed?</span></div>
            <div className="field date-field"><span className="field-label">WHEN</span><span className="field-value"><span className="field-symbol">▦</span> Add your dates</span></div>
          </div>
          <a className="button button-primary search-button" href="#travel-companions">Explore companions <Arrow /></a>
          <span className="search-note"><span aria-hidden="true">⌑</span> Verified adults only. Your exact location stays private.</span>
        </div>
      </div>

      <div className="hero-visual" aria-label="Illustration of travel plans connecting across a map">
        <div className="map-grid" />
        <svg className="route-line" viewBox="0 0 520 480" fill="none" aria-hidden="true">
          <path d="M87 375C150 327 144 278 226 281c86 3 65-98 151-104 51-4 44-53 73-83" stroke="#81943d" strokeWidth="2" strokeDasharray="5 8" />
          <path d="M67 250c55-90 109-46 148-97 39-50 19-83 84-98M205 433c14-55 76-52 94-114 18-62 88-68 147-28" stroke="#d8d5c9" strokeWidth="1" />
          <circle cx="87" cy="375" r="7" fill="#d7ef78" stroke="#173f35" strokeWidth="2" />
          <circle cx="450" cy="94" r="7" fill="#d7ef78" stroke="#173f35" strokeWidth="2" />
        </svg>
        <div className="map-coordinates">35.0116° N &nbsp;/&nbsp; 135.7681° E</div>
        <div className="map-label map-label-one"><span className="map-icon green">⌖</span><span><strong>Kyoto, Japan</strong><small>Autumn temple trails · 14 days</small></span></div>
        <div className="map-label map-label-two"><span className="map-icon lime">↗</span><span><strong>Dolomites, Italy</strong><small>High route · Easygoing pace</small></span></div>
        <div className="map-label map-label-three"><span className="map-icon stone">⌂</span><span><strong>Lisbon, Portugal</strong><small>Local recommendations</small></span></div>
        <div className="map-caption"><span className="caption-dot" /> PLANS THAT OVERLAP</div>
        <div className="visual-stamp"><span>✳</span><small>Good journeys<br />start together</small></div>
      </div>
    </section>
  );
}
