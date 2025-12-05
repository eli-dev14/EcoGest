import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { Trash2, Battery, MapPin, Calendar, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminBins = () => {
  const [bins, setBins] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBins();
  }, []);

  const fetchBins = async () => {
    const { data } = await supabase
      .from('bins')
      .select('*')
      .order('priority', { ascending: false });

    setBins(data || []);
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, { variant: any; label: string; color: string }> = {
      urgent: { variant: 'destructive', label: 'Urgent', color: 'border-l-destructive' },
      high: { variant: 'default', label: 'Élevé', color: 'border-l-alert-high' },
      preventive: { variant: 'secondary', label: 'Préventif', color: 'border-l-alert-warning' },
      normal: { variant: 'outline', label: 'Normal', color: 'border-l-success' },
    };
    return variants[priority] || variants.normal;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      active: { variant: 'outline', label: 'Actif' },
      inactive: { variant: 'secondary', label: 'Inactif' },
      maintenance: { variant: 'default', label: 'Maintenance' },
    };
    return variants[status] || variants.active;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestion des poubelles</h1>
            <p className="text-muted-foreground mt-1">
              {bins.length} poubelle{bins.length > 1 ? 's' : ''} connectée{bins.length > 1 ? 's' : ''}
            </p>
          </div>
          <Button onClick={() => navigate('/admin/bins/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une poubelle
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {bins.map((bin) => (
            <Card key={bin.id} className={`hover:shadow-lg transition-shadow border-l-4 ${getPriorityBadge(bin.priority).color}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                      <Trash2 className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{bin.name}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge {...getPriorityBadge(bin.priority)}>
                          {getPriorityBadge(bin.priority).label}
                        </Badge>
                        <Badge {...getStatusBadge(bin.status)}>
                          {getStatusBadge(bin.status).label}
                        </Badge>
                        <Badge variant="outline">{bin.waste_type}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Niveau de remplissage</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            bin.fill_level >= 90
                              ? 'bg-destructive'
                              : bin.fill_level >= 80
                              ? 'bg-alert-high'
                              : bin.fill_level >= 70
                              ? 'bg-alert-warning'
                              : 'bg-success'
                          }`}
                          style={{ width: `${bin.fill_level}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{bin.fill_level}%</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <Battery className="h-3 w-3" />
                      Batterie
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            bin.battery_level >= 50
                              ? 'bg-success'
                              : bin.battery_level >= 20
                              ? 'bg-alert-warning'
                              : 'bg-destructive'
                          }`}
                          style={{ width: `${bin.battery_level}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{bin.battery_level}%</span>
                    </div>
                  </div>
                </div>

                {bin.district && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{bin.district}</span>
                  </div>
                )}

                {bin.last_collection && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground pt-3 border-t">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Dernière collecte: {new Date(bin.last_collection).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default AdminBins;
