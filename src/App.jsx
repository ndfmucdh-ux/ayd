import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ScrollProvider } from '@/lib/ScrollContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { useNativeGestures } from '@/hooks/useNativeGestures';
import RouteTransitionProvider from '@/components/layout/RouteTransitionProvider';
import LanguageProvider from '@/lib/LanguageProvider';

// Layout
import AppLayout from '@/components/layout/AppLayout';
import RequireAuth from '@/components/RequireAuth';

// Pages
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import Cart from '@/pages/Cart';
import Checkout from '@/pages/Checkout';
import Profile from '@/pages/Profile';
import HealthQuiz from '@/pages/HealthQuiz';
import Learn from '@/pages/Learn';
import LoyaltyDashboard from '@/pages/LoyaltyDashboard';
import Orders from '@/pages/Orders';
import Subscriptions from '@/pages/Subscriptions';
import BarcodeScanner from '@/pages/BarcodeScanner';
import HealthTracker from '@/pages/HealthTracker';
import ScanLog from '@/pages/ScanLog';

const AuthenticatedApp = () => {
  useNativeGestures();
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-forest flex items-center justify-center">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <div className="w-6 h-6 border-2 border-forest/20 border-t-forest rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return (
    <RouteTransitionProvider>
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/profile/quiz" element={<RequireAuth><HealthQuiz /></RequireAuth>} />
        <Route path="/profile/loyalty" element={<RequireAuth><LoyaltyDashboard /></RequireAuth>} />
        <Route path="/profile/subscriptions" element={<RequireAuth><Subscriptions /></RequireAuth>} />
        <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
        <Route path="/scanner" element={<RequireAuth><BarcodeScanner /></RequireAuth>} />
        <Route path="/scan-log" element={<RequireAuth><ScanLog /></RequireAuth>} />
        <Route path="/health-tracker" element={<RequireAuth><HealthTracker /></RequireAuth>} />
      </Route>
      {/* Full-screen pages (no nav) */}
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </RouteTransitionProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <ScrollProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <LanguageProvider>
            <AuthenticatedApp />
          </LanguageProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
      </ScrollProvider>
    </AuthProvider>
  );
}

export default App;