import { useLayoutEffect, useState } from 'react';
import { ShieldCheck, CircleHelp, Moon, Sun } from 'lucide-react';

function getInitialTheme() {
  const savedTheme = window.localStorage.getItem('cloudguard-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function AppHeader() {
  const [theme, setTheme] = useState(getInitialTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('cloudguard-theme', theme);
  }, [theme]);

  return (
    <header className="topbar">
      <a className="brand" href="#main" aria-label="CloudGuard home">
        <span className="brand-mark"><ShieldCheck size={19} strokeWidth={2.3} /></span>
        <span>cloudguard</span>
      </a>
      <div className="topbar-right">
        <span className="demo-pill"><span className="demo-dot" /> DEMO ENVIRONMENT</span>
        <button className="icon-button theme-toggle" type="button" onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="icon-button help-button" type="button" aria-label="About this demo" title="About this demo">
          <CircleHelp size={18} />
        </button>
        <div className="avatar" aria-label="Demo user">DG</div>
      </div>
    </header>
  );
}
