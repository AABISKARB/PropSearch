import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api';
import { useAuthStore } from '../store/authStore';
import { Shield, ArrowLeft, Loader2 } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { access_token } = await authApi.login({ email, password });
      
      // Basic JWT decoding for admin flag
      // In a real app we'd use a proper library or trust the server's response more explicitly
      const payloadBase64 = access_token.split('.')[1];
      const payload = JSON.parse(window.atob(payloadBase64));
      
      setAuth(access_token, !!payload.is_admin);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md relative">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors text-sm mb-12">
          <ArrowLeft size={16} /> Back to Search
        </Link>
        
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-center w-16 h-16 bg-primary-500/10 rounded-2xl mb-8 mx-auto text-primary-500">
            <Shield size={32} />
          </div>
          
          <h1 className="text-3xl font-bold text-slate-50 text-center mb-2">Welcome Back</h1>
          <p className="text-slate-400 text-center mb-8">Agent Authentication Portal</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 ml-1">Email Address</label>
              <input 
                type="email"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 outline-none focus:border-primary-500/50 transition-colors"
                placeholder="agent@propsearch.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 ml-1">Password</label>
              <input 
                type="password"
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 outline-none focus:border-primary-500/50 transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-rose-400 text-sm font-medium text-center">{error}</p>
            )}

            <div className="grid grid-cols-2 gap-4 mt-6">
              {/* 10% Accent (Primary CTA) */}
              <button 
                type="submit"
                disabled={isLoading}
                className="bg-primary-500 rounded-xl py-3.5 font-bold text-slate-50 hover:bg-primary-400 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 duration-300"
              >
                {isLoading && <Loader2 className="animate-spin" size={18} />}
                Login
              </button>
              
              {/* 20% Secondary Complementary */}
              <Link 
                to="/register"
                className="bg-slate-800/80 border border-slate-700/60 rounded-xl py-3.5 font-bold text-slate-50 hover:bg-slate-700 hover:text-white hover:border-slate-600 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/50 duration-300 backdrop-blur-sm"
              >
                Sign In
              </Link>
            </div>
          </form>


        </div>
      </div>
    </div>
  );
}


