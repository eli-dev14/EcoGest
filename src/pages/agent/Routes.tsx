import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Route, MapPin, Clock, CheckCircle2 } from 'lucide-react';

const AgentRoutes = () => {
  const { user } = useAuth();
  const [routes, setRoutes] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchRoutes();
    }
  }, [user]);

  const fetchRoutes = async () => {
    const { data } = await supabase
      .from('routes')
      .select('*')
      .eq('assigned_agent_id', user?.id)
      .order('date', { ascending: false });

    setRoutes(data || []);
  };

  const updateRouteStatus = async (routeId: string, status: string) => {
    const updates: any = { status };
    
    if (status === 'in_progress') {
      updates.start_time = new Date().toISOString();
    } else if (status === 'completed') {
      updates.end_time = new Date().toISOString();
    }

    await supabase
      .from('routes')
      .update(updates)
      .eq('id', routeId);

    fetchRoutes();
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
          <h1 className="text-3xl font-bold text-foreground">Mes tournées</h1>
          <p className="text-muted-foreground mt-1">
            Consultez et gérez vos tournées de collecte
          </p>
        </div>

        <div className="space-y-4">
          {routes.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Route className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucune tournée assignée</p>
                <p className="text-muted-foreground text-center">
                  Vous n'avez pas de tournées planifiées pour le moment
                </p>
              </CardContent>
            </Card>
          ) : (
            routes.map((route) => (
              <Card key={route.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                        <Route className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl mb-2">{route.name}</CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge {...getStatusBadge(route.status)}>
                            {getStatusBadge(route.status).label}
                          </Badge>
                          <Badge variant="outline">
                            {new Date(route.date).toLocaleDateString('fr-FR')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {route.notes && (
                    <p className="text-muted-foreground">{route.notes}</p>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {route.start_time && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>Début: {new Date(route.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                    {route.end_time && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Fin: {new Date(route.end_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                    {route.estimated_distance && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>Distance: {route.estimated_distance} km</span>
                      </div>
                    )}
                  </div>

                  {route.status !== 'completed' && (
                    <div className="flex gap-2 pt-4 border-t">
                      {route.status === 'planned' && (
                        <Button onClick={() => updateRouteStatus(route.id, 'in_progress')}>
                          Démarrer la tournée
                        </Button>
                      )}
                      {route.status === 'in_progress' && (
                        <Button onClick={() => updateRouteStatus(route.id, 'completed')} variant="secondary">
                          Terminer la tournée
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AgentRoutes;
