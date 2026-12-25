import AccountActions from "@/components/session/AccountActions";

export default function HomeHeader() {
  return (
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
      <AccountActions />
    </header>
  );
}
