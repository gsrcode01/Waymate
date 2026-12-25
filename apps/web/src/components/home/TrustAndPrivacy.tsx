import { Arrow } from "./Icons";

export default function TrustAndPrivacy() {
  return (
    <section className="trust-section" id="trust">
      <div className="section-wrap">
        <div className="section-heading split-heading trust-heading"><div><span className="eyebrow section-eyebrow">BUILT AROUND YOUR CHOICES</span><h2>Trust, privacy &amp; clear boundaries</h2></div><p>Know what a profile means, what stays private, and where Waymate fits in your plans.</p></div>
        <div className="trust-cards">
          <article className="trust-card"><span className="trust-symbol">⌑</span><h3>Identity verification</h3><p>Verification helps confirm identity. Members see verification status, not ID documents.</p><small>VERIFICATION IS NOT A BACKGROUND CHECK</small></article>
          <article className="trust-card"><span className="trust-symbol">◉</span><h3>Location on your terms</h3><p>Discovery uses approximate trip areas. Live location is separate and opt-in for a trip.</p><small>YOU CHOOSE IF AND WHEN TO SHARE</small></article>
          <article className="trust-card"><span className="trust-symbol">⊘</span><h3>Not a dating or booking app</h3><p>Waymate connects people. Any travel plans or local fees are arranged directly between you.</p><small>NO RIDES, TICKETS, OR PAYMENTS</small></article>
        </div>
        <div className="clarity-note"><span className="clarity-shield">◇</span><p><strong>You stay in control.</strong> A connection is an introduction, not a booking or promise to meet. Choose what to share and make plans at your own pace.</p><a href="#get-started">Our trust principles <Arrow /></a></div>
      <div className="final-cta" id="get-started"><div><span className="eyebrow">INDEPENDENT ADULT EXPLORERS</span><h2>Your next journey has room for one more.</h2><p>Find people whose plans lead somewhere like yours.</p></div><div className="cta-actions"><a className="button button-quiet" href="/trips">Find a companion</a><a className="button button-lime" href="/trips">Meet a local <Arrow /></a></div></div>
      </div>
    </section>
  );
}
