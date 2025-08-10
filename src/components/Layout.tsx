import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { House, Utensils, Baby, Bed, TrendingUp, Heart, Settings } from 'lucide-react';

const Layout: React.FC = () => {
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/', icon: House },
    { name: 'Feed', href: '/feed', icon: Utensils },
    { name: 'Diaper', href: '/diaper', icon: Baby },
    { name: 'Sleep', href: '/sleep', icon: Bed },
    { name: 'Growth', href: '/growth', icon: TrendingUp },
    { name: 'Health', href: '/health', icon: Heart },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="page-header">
        <div className="container">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-white">Baby Tracker</h1>
            <Link
              to="/settings"
              className="p-2 text-white text-opacity-80 hover:text-white rounded-lg hover:bg-white hover:bg-opacity-10 transition-all duration-200"
            >
              <Settings size={20} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24">
        <div className="container">
          <Outlet />
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="nav-bottom">
        <div className="nav-grid">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="nav-icon" />
                <span className="nav-label">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
