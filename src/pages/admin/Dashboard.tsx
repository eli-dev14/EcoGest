import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Trash2, Route, Users, AlertCircle, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBins: 0,
    urgentBins: 0,
    totalRoutes: 0,
    totalUsers: 0,
    activeIncidents: 0,
    pendingReports: 0,
    avgFillLevel: 0,
    collectionsToday: 0,
  });

  const [recentIncidents, setRecentIncidents] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
    fetchRecentIncidents();
  }, []);

  const fetchStats = async () => {
    const today = new Date().toISOString().split('T')[0];

    const [bins, routes, profiles, incidents, reports, collections] = await Promise.all([
      supabase.from('bins').select('*'),
      supabase.from('routes').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('incidents').select('*').eq('status', 'reported'),
      supabase.from('reports').select('*').eq('status', 'submitted'),
      supabase.from('collections').select('*').gte('collection_date', today),
    ]);

    const totalBins = bins.data?.length || 0;
    const urgentBins = bins.data?.filter(b => b.priority === 'urgent').length || 0;
    const avgFillLevel = bins.data?.reduce((acc, b) => acc + (b.fill_level || 0), 0) / (totalBins || 1);

    setStats({
      totalBins,
      urgentBins,
      totalRoutes: routes.data?.length || 0,
      totalUsers: profiles.data?.length || 0,
      activeIncidents: incidents.data?.length || 0,
      pendingReports: reports.data?.length || 0,
      avgFillLevel: Math.round(avgFillLevel),
      collectionsToday: collections.data?.length || 0,
    });
  };

  const fetchRecentIncidents = async () => {
    const { data } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    setRecentIncidents(data || []);
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      urgent: { variant: 'destructive', label: 'Urgent' },
      high: { variant: 'default', label: 'Élevé' },
      preventive: { variant: 'secondary', label: 'Préventif' },
      normal: { variant: 'outline', label: 'Normal' },
    };
    return variants[priority] || variants.normal;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tableau de bord Administrateur</h1>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble complète du système
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-primary hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Poubelles totales
                </CardTitle>
                <Trash2 className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalBins}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.urgentBins} urgentes
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tournées actives
                </CardTitle>
                <Route className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalRoutes}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.collectionsToday} collectes aujourd'hui
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Utilisateurs
                </CardTitle>
                <Users className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total inscrits
              </p>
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
              <p className="text-xs text-muted-foreground mt-1">
                {stats.pendingReports} signalements en attente
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Taux de remplissage moyen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold text-foreground">{stats.avgFillLevel}%</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    {stats.avgFillLevel > 70 ? (
                      <>
                        <TrendingUp className="h-3 w-3 text-alert-warning" />
                        <span>Nécessite attention</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="h-3 w-3 text-success" />
                        <span>Normal</span>
                      </>
                    )}
                  </div>
                </div>
                <Activity className="h-10 w-10 text-muted-foreground opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Efficacité des tournées</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold text-foreground">87%</div>
                  <div className="flex items-center gap-1 text-xs text-success mt-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>+5% ce mois</span>
                  </div>
                </div>
                <Route className="h-10 w-10 text-muted-foreground opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Satisfaction citoyenne</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold text-foreground">92%</div>
                  <div className="flex items-center gap-1 text-xs text-success mt-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>+12% ce mois</span>
                  </div>
                </div>
                <Users className="h-10 w-10 text-muted-foreground opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Incidents */}
        <Card>
          <CardHeader>
            <CardTitle>Incidents récents</CardTitle>
            <CardDescription>Derniers incidents signalés nécessitant attention</CardDescription>
          </CardHeader>
          <CardContent>
            {recentIncidents.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucun incident récent
              </p>
            ) : (
              <div className="space-y-4">
                {recentIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                        <AlertCircle className="h-6 w-6 text-destructive" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{incident.type}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-1">{incident.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(incident.created_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <Badge {...getPriorityBadge(incident.priority)}>
                      {getPriorityBadge(incident.priority).label}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
