import { Link } from 'react-router-dom';
import { crumbs } from '../seo.js';

export default function Breadcrumbs({ path }) {
  const trail = crumbs(path);
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {trail.map((c, i) =>
        i === trail.length - 1 ? (
          <span key={c.path} aria-current="page">{c.name}</span>
        ) : (
          <span key={c.path}>
            {c.path.startsWith('/#') ? <a href={c.path}>{c.name}</a> : <Link to={c.path}>{c.name}</Link>}
          </span>
        )
      )}
    </nav>
  );
}
