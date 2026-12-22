import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { NAV } from '@/app/routes';

/** The App and console side of the system: four big rows between ink rules. */
export function Interfaces() {
  return (
    <section className="home-sheet home-pad" aria-labelledby="interfaces-title">
      <h2 id="interfaces-title" className="home-h2">
        App 与后台
      </h2>
      <ul className="home-lines">
        {NAV.filter((s) => ['foundations', 'components', 'patterns', 'platforms'].includes(s.id)).map((s) => (
          <li key={s.id}>
            <Link to={s.path}>
              <span className="display">{s.title}</span>
              <span className="home-lines-list">
                {s.items.slice(0, 6).map((i) => (
                  <span key={i.path}>{i.title}</span>
                ))}
              </span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
