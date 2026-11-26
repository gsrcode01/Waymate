const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="arrow-icon">
    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Check = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="check-icon">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
    <path d="m6.5 10 2.2 2.2 4.8-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Waymate home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>waymate</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#travel-companions">Travel companions</a>
          <a href="#destination-locals">Destination locals</a>
          <a href="#trust">Trust &amp; privacy</a>
        </nav>
        <div className="header-actions">
          <a className="header-login" href="/trips">My trips</a>
          <a className="header-login" href="/login">Log in</a>
          <a className="header-cta" href="/signup">Sign up <Arrow /></a>
        </div>
      </header>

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

      <section className="method-section section-wrap" id="how-it-works">
        <div className="center-heading"><span className="eyebrow section-eyebrow">A LITTLE MORE IN COMMON</span><h2>How Waymate works</h2><p>Find a good fit first. Decide what comes next together.</p></div>
        <div className="steps">
          <article className="step-card"><span className="step-number">01</span><span className="step-glyph">⌁</span><h3>Share your plans</h3><p>Add your destination, dates, route, travel mode, and what kind of company you’re looking for.</p><span className="step-foot">YOUR TRIP, YOUR TERMS</span></article>
          <article className="step-card"><span className="step-number">02</span><span className="step-glyph">◎</span><h3>Find your overlap</h3><p>Explore relevant trips and local profiles. Check out verified profiles and shared details.</p><span className="step-foot">DISCOVERY WITH CONTEXT</span></article>
          <article className="step-card"><span className="step-number">03</span><span className="step-glyph">↗</span><h3>Connect, then decide</h3><p>Send a request. If it’s accepted, chat and work out the details directly with each other.</p><span className="step-foot">NO BOOKINGS OR FARES</span></article>
        </div>
      </section>

      <section className="trust-section" id="trust">
        <div className="section-wrap">
          <div className="section-heading split-heading trust-heading"><div><span className="eyebrow section-eyebrow">BUILT AROUND YOUR CHOICES</span><h2>Trust, privacy &amp; clear boundaries</h2></div><p>Know what a profile means, what stays private, and where Waymate fits in your plans.</p></div>
          <div className="trust-cards">
            <article className="trust-card"><span className="trust-symbol">⌑</span><h3>Identity verification</h3><p>Verification helps confirm identity. Members see verification status, not ID documents.</p><small>VERIFICATION IS NOT A BACKGROUND CHECK</small></article>
            <article className="trust-card"><span className="trust-symbol">◉</span><h3>Location on your terms</h3><p>Discovery uses approximate trip areas. Live location is separate and opt-in for a trip.</p><small>YOU CHOOSE IF AND WHEN TO SHARE</small></article>
            <article className="trust-card"><span className="trust-symbol">⊘</span><h3>Not a dating or booking app</h3><p>Waymate connects people. Any travel plans or local fees are arranged directly between you.</p><small>NO RIDES, TICKETS, OR PAYMENTS</small></article>
          </div>
          <div className="clarity-note"><span className="clarity-shield">◇</span><p><strong>You stay in control.</strong> A connection is an introduction, not a booking or promise to meet. Choose what to share and make plans at your own pace.</p><a href="#get-started">Our trust principles <Arrow /></a></div>
        <div className="final-cta" id="get-started"><div><span className="eyebrow">INDEPENDENT ADULT EXPLORERS</span><h2>Your next journey has room for one more.</h2><p>Find people whose plans lead somewhere like yours.</p></div><div className="cta-actions"><a className="button button-quiet" href="/signup">Find a companion</a><a className="button button-lime" href="/signup">Meet a local <Arrow /></a></div></div>
        </div>
      </section>

      <footer className="site-footer section-wrap">
        <div className="footer-about"><a className="brand" href="#top"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>waymate</span></a><p>Find someone going your way.<br />A more considered way to travel together.</p><span className="footer-badge"><span /> ADULT TRAVEL COMMUNITY</span></div>
        <div className="footer-column"><strong>EXPLORE</strong><a href="#how-it-works">How it works</a><a href="#travel-companions">Travel companions</a><a href="#destination-locals">Destination locals</a></div>
        <div className="footer-column"><strong>TRUST &amp; PRIVACY</strong><a href="#trust">Verification</a><a href="#trust">Location sharing</a><a href="#trust">Community standards</a></div>
        <div className="footer-column"><strong>THE DETAILS</strong><a href="#trust">Privacy &amp; safety</a><a href="#trust">Service boundaries</a><a href="#how-it-works">About Waymate</a></div>
        <div className="footer-bottom"><span>© 2026 Waymate</span><span>People first. Plans together.</span></div>
      </footer>
    </main>
  );
}
