import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AlertCircle, Calendar, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const AgentIncidents = () => {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchIncidents();
    }
  }, [user]);

  const fetchIncidents = async () => {
    const { data } = await supabase
      .from('incidents')
      .select('*')
      .eq('agent_id', user?.id)
      .order('created_at', { ascending: false });

    setIncidents(data || []);
  };

  const updateIncidentStatus = async (incidentId: string, status: string) => {
    const updates: any = { status };
    
    if (status === 'resolved') {
      updates.resolved_at = new Date().toISOString();
    }

    await supabase
      .from('incidents')
      .update(updates)
      .eq('id', incidentId);

    fetchIncidents();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      reported: { variant: 'destructive', label: 'Signalé' },
      in_progress: { variant: 'default', label: 'En cours' },
      resolved: { variant: 'outline', label: 'Résolu' },
    };
    return variants[status] || variants.reported;
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      urgent: { variant: 'destructive', label: 'Urgent' },
      high: { variant: 'default', label: 'Élevé' },
      normal: { variant: 'outline', label: 'Normal' },
    };
    return variants[priority] || variants.normal;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Incidents</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les incidents signalés lors de vos tournées
          </p>
        </div>

        <div className="space-y-4">
          {incidents.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucun incident</p>
                <p className="text-muted-foreground text-center">
                  Vous n'avez signalé aucun incident pour le moment
                </p>
              </CardContent>
            </Card>
          ) : (
            incidents.map((incident) => (
              <Card key={incident.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                        <AlertCircle className="h-6 w-6 text-destructive" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{incident.type}</CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge {...getStatusBadge(incident.status)}>
                            {getStatusBadge(incident.status).label}
                          </Badge>
                          <Badge {...getPriorityBadge(incident.priority)}>
                            {getPriorityBadge(incident.priority).label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">{incident.description}</p>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Signalé le {new Date(incident.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    
                    {incident.latitude && incident.longitude && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>
                          Position: {incident.latitude}, {incident.longitude}
                        </span>
                      </div>
                    )}

                    {incident.resolved_at && (
                      <div className="flex items-center gap-2 text-success">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Résolu le {new Date(incident.resolved_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  {incident.status === 'reported' && (
                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        onClick={() => updateIncidentStatus(incident.id, 'in_progress')}
                        variant="secondary"
                      >
                        Prendre en charge
                      </Button>
                      <Button
                        onClick={() => updateIncidentStatus(incident.id, 'resolved')}
                      >
                        Marquer comme résolu
                      </Button>
                    </div>
                  )}

                  {incident.status === 'in_progress' && (
                    <div className="pt-4 border-t">
                      <Button
                        onClick={() => updateIncidentStatus(incident.id, 'resolved')}
                      >
                        Marquer comme résolu
                      </Button>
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

export default AgentIncidents;
