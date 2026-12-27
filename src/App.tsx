import { BookOpen, CalendarCheck, Library, Map, Moon, Music2, Radar, Sun, Tally4, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Dock } from './components/Dock.tsx';
import { setSettings, useStore } from './lib/store.ts';
import { Analytics } from './pages/Analytics.tsx';
import { Lesson } from './pages/Lesson.tsx';
import { Notebook, Ragas } from './pages/Ragas.tsx';
import { Reading } from './pages/Reading.tsx';
import { Roadmap } from './pages/Roadmap.tsx';
import { Today } from './pages/Today.tsx';
import { TunerPage } from './pages/TunerPage.tsx';
import { Vault } from './pages/Vault.tsx';

const NAV: [string, string, LucideIcon][] = [
  ['', 'Today', CalendarCheck], ['roadmap', 'Roadmap', Map], ['ragas', 'Ragas', Music2], ['reading', 'Reading', BookOpen],
  ['vault', 'Repertoire', Library], ['tuner', 'Tuner', Tally4], ['analytics', 'Progress', Radar],
];

const useRoute = () => {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const [page = '', arg] = hash.replace(/^#\/?/, '').split('/');
  return { page, arg };
};

export function App() {
  const { page, arg } = useRoute();
  const { settings } = useStore();
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; }, [settings.theme]);

  const view = () => {
    switch (page) {
      case 'roadmap': return <Roadmap focus={Number(arg) || undefined} />;
      case 'lesson': return <Lesson key={arg} id={arg} />;
      case 'ragas': return <Ragas id={arg} />;
      case 'notebook': return <Notebook page={Number(arg)} />;
      case 'reading': return <Reading id={Number(arg) || 1} />;
      case 'vault': return <Vault />;
      case 'tuner': return <TunerPage />;
      case 'analytics': return <Analytics />;
      default: return <Today />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <nav aria-label="Main" className="flex gap-1 overflow-x-auto bg-rail p-2 text-rail-ink md:sticky md:top-0 md:h-screen md:w-44 md:flex-none md:flex-col md:p-3">
        <p className="hidden px-2 pb-4 font-display text-2xl leading-tight md:block">Violin<br />Riyaz <span lang="hi" className="block text-base text-gold">तंतु लिपि</span></p>
        {NAV.map(([to, label, Icon]) => {
          const on = page === to || (to === 'ragas' && page === 'notebook');
          return (
            <a key={label} href={`#/${to}`} aria-current={on ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold whitespace-nowrap transition-colors ${on ? 'bg-gold text-[oklch(0.22_0.09_300)]' : 'hover:bg-white/10'}`}>
              <Icon size={18} aria-hidden="true" /> {label}
            </a>
          );
        })}
        <button className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 whitespace-nowrap hover:bg-white/10 md:mt-auto" onClick={() => setSettings({ theme: settings.theme === 'studio' ? 'parchment' : 'studio' })}>
          {settings.theme === 'studio' ? <><Sun size={18} /> Parchment</> : <><Moon size={18} /> Dark studio</>}
        </button>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{view()}</main>
        <Dock />
      </div>
    </div>
  );
}
