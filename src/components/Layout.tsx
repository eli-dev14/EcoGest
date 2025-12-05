import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { NavLink } from '@/components/NavLink';
import {
  LayoutDashboard,
  MapPin,
  AlertCircle,
  Route,
  Trash2,
  Users,
  LogOut,
  Leaf,
  Menu,
  FileText,
  Home,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { userRole, signOut } = useAuth();

  const getNavItems = () => {
    switch (userRole) {
      case 'admin':
        return [
          { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
          { to: '/admin/bins', icon: Trash2, label: 'Poubelles' },
          { to: '/admin/routes', icon: Route, label: 'Tournées' },
          { to: '/admin/users', icon: Users, label: 'Utilisateurs' },
          { to: '/admin/reports', icon: FileText, label: 'Signalements' },
        ];
      case 'agent':
        return [
          { to: '/agent/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
          { to: '/agent/routes', icon: Route, label: 'Mes tournées' },
          { to: '/agent/collections', icon: Trash2, label: 'Collections' },
          { to: '/agent/incidents', icon: AlertCircle, label: 'Incidents' },
          { to: '/agent/reports', icon: FileText, label: 'Signalements' },
        ];
      case 'citizen':
        return [
          { to: '/citizen/home', icon: Home, label: 'Accueil' },
          { to: '/citizen/map', icon: MapPin, label: 'Carte' },
          { to: '/citizen/reports', icon: AlertCircle, label: 'Mes signalements' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <Leaf className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">EcoGest</h2>
            <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            activeClassName="bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
          >
            <item.icon className="h-5 w-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={signOut}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Déconnexion
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">EcoGest</span>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <NavContent />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 border-r border-border bg-card h-screen sticky top-0">
          <NavContent />
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
};
