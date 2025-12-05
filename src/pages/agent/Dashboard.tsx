import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Route, Trash2, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const AgentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayRoutes: 0,
    pendingCollections: 0,
    completedToday: 0,
    activeIncidents: 0,
  });
  const [todayRoutes, setTodayRoutes] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchTodayRoutes();
    }
  }, [user]);

  const fetchStats = async () => {
    const today = new Date().toISOString().split('T')[0];

    const { data: routes } = await supabase
      .from('routes')
      .select('*')
      .eq('assigned_agent_id', user?.id)
      .eq('date', today);

    const { data: collections } = await supabase
      .from('collections')
      .select('*')
      .eq('agent_id', user?.id)
      .gte('collection_date', new Date().toISOString().split('T')[0]);

    const { data: incidents } = await supabase
      .from('incidents')
      .select('*')
      .eq('agent_id', user?.id)
      .eq('status', 'reported');

    setStats({
      todayRoutes: routes?.length || 0,
      pendingCollections: collections?.length || 0,
      completedToday: collections?.filter(c => c.issue_reported === false).length || 0,
      activeIncidents: incidents?.length || 0,
    });
  };

  const fetchTodayRoutes = async () => {
    const today = new Date().toISOString().split('T')[0];

    const { data: routes } = await supabase
      .from('routes')
      .select('*')
      .eq('assigned_agent_id', user?.id)
      .eq('date', today)
      .order('start_time', { ascending: true });

    setTodayRoutes(routes || []);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      planned: { variant: 'secondary', label: 'Planifiée' },
      in_progress: { variant: 'default', label: 'En cours' },
      completed: { variant: 'outline', label: 'Terminée' },
    };
    return variants[status] || variants.planned;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tableau de bord Agent</h1>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble de vos missions du jour
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-primary hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tournées du jour
                </CardTitle>
                <Route className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.todayRoutes}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-alert-warning hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Collections en attente
                </CardTitle>
                <Clock className="h-5 w-5 text-alert-warning" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.pendingCollections}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-success hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Complétées aujourd'hui
                </CardTitle>
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.completedToday}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-destructive hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Incidents actifs
                </CardTitle>
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.activeIncidents}</div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Routes */}
        <Card>
          <CardHeader>
            <CardTitle>Mes tournées du jour</CardTitle>
            <CardDescription>Planification de vos collectes</CardDescription>
          </CardHeader>
          <CardContent>
            {todayRoutes.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucune tournée planifiée pour aujourd'hui
              </p>
            ) : (
              <div className="space-y-4">
                {todayRoutes.map((route) => (
                  <div
                    key={route.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                        <Route className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{route.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {route.start_time ? new Date(route.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Non planifié'}
                        </p>
                      </div>
                    </div>
                    <Badge {...getStatusBadge(route.status)}>
                      {getStatusBadge(route.status).label}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="bg-gradient-secondary text-white">
          <CardHeader>
            <CardTitle>Conseils du jour</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-white/90">
              <li className="flex items-start gap-2">
                <Trash2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <span>Prenez des photos avant et après chaque collecte</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <span>Signalez immédiatement tout incident ou problème technique</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <span>Validez chaque collecte dans l'application</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AgentDashboard;
