import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import '@fontsource/shrikhand/400.css';
import '@fontsource/hind/400.css';
import '@fontsource/hind/600.css';
import '@fontsource/kalam/400.css';
import './styles.css';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Calendar from './pages/Calendar.jsx';
import Admin from './pages/Admin.jsx';
import WinterSky from './components/WinterSky.jsx';

function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <WinterSky />
      <header className="top">
        <Link to="/">Festival Calendar 2027</Link>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<main className="shared"><h1>This page does not exist</h1><Link className="button button-yolk" to="/">Go to the start</Link></main>} />
      </Routes>
    </>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><App /></BrowserRouter></React.StrictMode>);
