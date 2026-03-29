import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AdminBadge } from './AdminBadge';
import { LogOut, User, Search, Home } from 'lucide-react';

export function Navbar() {
  const { token, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isBrowse = location.pathname === '/' || location.pathname === '/listings';
  const isListProperty = location.pathname === '/list-property';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const activeLinkCls = "px-4 py-2 bg-primary-500 text-slate-50 text-sm font-bold rounded-xl transition-all shadow-lg shadow-primary-500/20";
  const inactiveLinkCls = "px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 text-sm font-bold rounded-xl hover:bg-slate-800 hover:border-slate-700 hover:text-slate-200 transition-all";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
      <div className="max-w-[1500px] w-full mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-slate-50 shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform">
            <Home size={24} />
          </div>
          <span className="text-xl font-black text-slate-100 tracking-tighter">
            PROP<span className="text-primary-500">SEARCH</span>
          </span>
        </Link>

        {!isAuthPage && (
          <div className="flex items-center gap-4 sm:gap-6">
            <Link 
              to="/" 
              className={`hidden md:flex items-center ${isBrowse ? activeLinkCls : inactiveLinkCls}`}
            >
              Browse
            </Link>
            
            {token ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/list-property"
                  className={isListProperty ? activeLinkCls : inactiveLinkCls}
                >
                  List Property
                </Link>
                {isAdmin && <AdminBadge />}
                <div className="flex items-center gap-3 pl-4 border-l border-slate-800">

                  <Link 
                    to="/profile"
                    className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-primary-500 hover:border-primary-500/50 transition-all cursor-pointer"
                  >
                    <User size={16} />
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-rose-400 transition-colors p-1.5"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="px-6 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-bold text-slate-200 hover:bg-slate-800 transition-all hover:border-slate-700"
              >
                Agent Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
