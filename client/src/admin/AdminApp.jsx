import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { getToken, setToken } from '../api.js';
import { site } from '../data/site.js';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Enquiries from './Enquiries.jsx';
import Events from './Events.jsx';
import EventDetail from './EventDetail.jsx';
import Expenses from './Expenses.jsx';
import Works from './Works.jsx';
import Reviews from './Reviews.jsx';
import './admin.css';

const nav = [
  ['/admin', 'Dashboard', true],
  ['/admin/enquiries', 'Enquiries'],
  ['/admin/events', 'Events and accounts'],
  ['/admin/expenses', 'Expenses'],
  ['/admin/works', 'Gallery posts'],
  ['/admin/reviews', 'Reviews'],
];

export default function AdminApp() {
  const [token, setTok] = useState(getToken());

  useEffect(() => {
    const out = () => setTok(null);
    window.addEventListener('ge-logout', out);
    document.title = 'Admin | Gupta Elite Events';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => {
      window.removeEventListener('ge-logout', out);
      robots.remove();
    };
  }, []);

  if (!token) {
    return <Login onLogin={(t) => { setToken(t); setTok(t); }} />;
  }

  return (
    <div className="adm">
      <aside className="adm__side">
        <div className="adm__brand">
          <img src={site.logoMark} alt="" />
          <span>Admin</span>
        </div>
        <nav>
          {nav.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="adm__side-foot">
          <a href="/" target="_blank" rel="noreferrer">View website</a>
          <button onClick={() => { setToken(null); setTok(null); }}>Log out</button>
        </div>
      </aside>
      <main className="adm__main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="works" element={<Works />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
