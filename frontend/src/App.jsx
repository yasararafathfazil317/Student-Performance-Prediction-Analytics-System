import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Users, Sparkles, LineChart } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Prediction from './pages/Prediction';
import Analytics from './pages/Analytics';
import './index.css';

// Active link highlighting component
const NavLinks = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
        <Home size={20} />
        Home
      </Link>
      <Link to="/students" className={`nav-link ${isActive('/students') ? 'active' : ''}`}>
        <Users size={20} />
        Students
      </Link>
      <Link to="/predict" className={`nav-link ${isActive('/predict') ? 'active' : ''}`}>
        <Sparkles size={20} />
        Predict
      </Link>
      <Link to="/analytics" className={`nav-link ${isActive('/analytics') ? 'active' : ''}`}>
        <LineChart size={20} />
        Data
      </Link>
    </>
  );
};

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Ambient Glows */}
        <div className="ambient-bg">
          <div className="orb-1"></div>
          <div className="orb-2"></div>
        </div>

        {/* Top Navbar */}
        <header className="app-header">
          <div className="logo-section">
            <h1>Lumina Insight</h1>
          </div>
          <nav className="nav-menu">
            <NavLinks />
          </nav>
          <div className="user-section">
            <div className="user-avatar">LI</div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/predict" element={<Prediction />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
