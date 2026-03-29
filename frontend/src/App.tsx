import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchPage } from './pages/SearchPage';
import { DetailPage } from './pages/DetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ListPropertyPage } from './pages/ListPropertyPage';
import { EditPropertyPage } from './pages/EditPropertyPage';
import { EditProfilePage } from './pages/EditProfilePage';
import { Navbar } from './components/Navbar';
import { useAuthStore } from './store/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Wrapper that redirects unauthenticated users to /login
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-slate-950 font-sans selection:bg-primary-500/30">
          <Navbar />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes */}
            <Route path="/" element={<PrivateRoute><SearchPage /></PrivateRoute>} />
            <Route path="/listings" element={<PrivateRoute><SearchPage /></PrivateRoute>} />
            <Route path="/listings/:id" element={<PrivateRoute><DetailPage /></PrivateRoute>} />
            <Route path="/listings/:id/edit" element={<PrivateRoute><EditPropertyPage /></PrivateRoute>} />
            <Route path="/list-property" element={<PrivateRoute><ListPropertyPage /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><EditProfilePage /></PrivateRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
