import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Home, Baby, Utensils, Bed, TrendingUp, Settings } from 'lucide-react';

const Layout: React.FC = () => {
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/feed', icon: Utensils, label: 'Feed' },
    { path: '/diaper', icon: Baby, label: 'Diaper' },
    { path: '/sleep', icon: Bed, label: 'Sleep' },
    { path: '/growth', icon: TrendingUp, label: 'Growth' },
  ];

  return (
    <div>
      {/* Header */}
      <header>
        <div>
          <div>
            <h1>Baby Tracker</h1>
            <Link to="/settings">
              <Settings size={24} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <div>
          <Outlet />
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav>
        <div>
          <div>
            {navItems.map(({ path, icon: Icon, label }) => {
              return (
                <Link
                  key={path}
                  to={path}
                >
                  <Icon size={22} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Layout;
