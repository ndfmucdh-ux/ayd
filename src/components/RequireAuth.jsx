import { useAuth } from '@/lib/AuthContext';
import LoginWall from '@/components/auth/LoginWall';

/**
 * RequireAuth — route-level guard. Renders ONLY the LoginWall for
 * unauthenticated users and never mounts the protected children, so the
 * protected content does not exist in the DOM tree (immune to swipe-back).
 */
export default function RequireAuth({ children }) {
  const { isAuthenticated, isLoadingAuth, authChecked } = useAuth();

  // While auth status is still being determined, show a branded spinner —
  // never the protected content.
  if (isLoadingAuth || !authChecked) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-forest/20 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginWall />;
  }

  return children;
}