import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { ShoppingCart, Package, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import LoginButton from '../auth/LoginButton';
import ProfileSetupDialog from '../auth/ProfileSetupDialog';
import BrandLogo from '../branding/BrandLogo';
import { useCart } from '@/hooks/useCart';
import { useGetCallerUserProfile } from '@/hooks/useQueries';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';

export default function AppShell() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const { cartItemCount } = useCart();
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const isActive = (path: string) => {
    return routerState.location.pathname === path;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container-custom">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-6">
              <button
                onClick={() => navigate({ to: '/' })}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <BrandLogo />
              </button>

              <nav className="hidden md:flex items-center gap-1">
                <Button
                  variant={isActive('/') ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => navigate({ to: '/' })}
                  className="gap-2"
                >
                  <Home className="h-4 w-4" />
                  <span>Home</span>
                </Button>

                <Button
                  variant={isActive('/orders') ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => navigate({ to: '/orders' })}
                  className="gap-2"
                >
                  <Package className="h-4 w-4" />
                  <span>Orders</span>
                </Button>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated && userProfile && (
                <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Hi, {userProfile.name}</span>
                </div>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/cart' })}
                className="relative gap-2"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  >
                    {cartItemCount}
                  </Badge>
                )}
                <span className="hidden sm:inline">Cart</span>
              </Button>

              <LoginButton />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-card mt-auto">
        <div className="container-custom py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>© 2026. Built with</span>
              <span className="text-primary">❤</span>
              <span>using</span>
              <a
                href="https://caffeine.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </div>

            <nav className="flex md:hidden items-center gap-2">
              <Button
                variant={isActive('/') ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => navigate({ to: '/' })}
              >
                <Home className="h-4 w-4" />
              </Button>
              <Button
                variant={isActive('/orders') ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => navigate({ to: '/orders' })}
              >
                <Package className="h-4 w-4" />
              </Button>
            </nav>
          </div>
        </div>
      </footer>

      {showProfileSetup && <ProfileSetupDialog />}
    </div>
  );
}
