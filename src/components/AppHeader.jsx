import { ShieldCheck, CircleHelp } from 'lucide-react';

export default function AppHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="#main" aria-label="CloudGuard home">
        <span className="brand-mark"><ShieldCheck size={19} strokeWidth={2.3} /></span>
        <span>cloudguard</span>
      </a>
      <div className="topbar-right">
        <span className="demo-pill"><span className="demo-dot" /> DEMO ENVIRONMENT</span>
        <button className="icon-button help-button" type="button" aria-label="About this demo" title="About this demo">
          <CircleHelp size={18} />
        </button>
        <div className="avatar" aria-label="Demo user">DG</div>
      </div>
    </header>
  );
}
