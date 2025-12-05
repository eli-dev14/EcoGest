import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Route, Calendar, MapPin, User, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminRoutes = () => {
  const [routes, setRoutes] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    const { data } = await supabase
      .from('routes')
      .select('*, profiles(full_name)')
      .order('date', { ascending: false });

    setRoutes(data || []);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string; color: string }> = {
      planned: { variant: 'secondary', label: 'Planifiée', color: 'border-l-secondary' },
      in_progress: { variant: 'default', label: 'En cours', color: 'border-l-primary' },
      completed: { variant: 'outline', label: 'Terminée', color: 'border-l-success' },
    };
    return variants[status] || variants.planned;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestion des tournées</h1>
            <p className="text-muted-foreground mt-1">
              {routes.length} tournée{routes.length > 1 ? 's' : ''} planifiée{routes.length > 1 ? 's' : ''}
            </p>
          </div>
          <Button onClick={() => navigate('/admin/routes/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Créer une tournée
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-secondary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Planifiées
                </CardTitle>
                <Calendar className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {routes.filter(r => r.status === 'planned').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  En cours
                </CardTitle>
                <Route className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {routes.filter(r => r.status === 'in_progress').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-success">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Terminées
                </CardTitle>
                <Route className="h-5 w-5 text-success" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {routes.filter(r => r.status === 'completed').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Routes list */}
        <div className="space-y-4">
          {routes.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Route className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucune tournée planifiée</p>
                <p className="text-muted-foreground text-center">
                  Les tournées apparaîtront ici une fois créées
                </p>
              </CardContent>
            </Card>
          ) : (
            routes.map((route) => (
              <Card key={route.id} className={`hover:shadow-lg transition-shadow border-l-4 ${getStatusBadge(route.status).color}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                        <Route className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {route.profiles && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        <span>Agent: {route.profiles.full_name}</span>
                      </div>
                    )}

                    {route.estimated_distance && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>Distance estimée: {route.estimated_distance} km</span>
                      </div>
                    )}

                    {route.start_time && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Début: {new Date(route.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}

                    {route.end_time && (
                      <div className="flex items-center gap-2 text-success">
                        <Calendar className="h-4 w-4" />
                        <span>Fin: {new Date(route.end_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AdminRoutes;
