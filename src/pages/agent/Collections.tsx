import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Trash2, CheckCircle2, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const AgentCollections = () => {
  const { user } = useAuth();
  const [collections, setCollections] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchCollections();
    }
  }, [user]);

  const fetchCollections = async () => {
    const { data } = await supabase
      .from('collections')
      .select('*, bins(name, district, waste_type)')
      .eq('agent_id', user?.id)
      .order('collection_date', { ascending: false });

    setCollections(data || []);
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Collections</h1>
          <p className="text-muted-foreground mt-1">
            Historique de vos collectes
          </p>
        </div>

        <div className="space-y-4">
          {collections.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Trash2 className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucune collecte enregistrée</p>
                <p className="text-muted-foreground text-center">
                  Vos collectes apparaîtront ici une fois effectuées
                </p>
              </CardContent>
            </Card>
          ) : (
            collections.map((collection) => (
              <Card key={collection.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                        <Trash2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl mb-2">
                          {collection.bins?.name || 'Poubelle'}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{collection.bins?.waste_type}</Badge>
                          {collection.bins?.district && (
                            <Badge variant="secondary">{collection.bins.district}</Badge>
                          )}
                          {collection.issue_reported ? (
                            <Badge variant="destructive">Incident signalé</Badge>
                          ) : (
                            <Badge variant="outline" className="border-success text-success">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Complétée
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Niveau avant:</span>
                      <span className="ml-2 font-medium">{collection.fill_level_before}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Niveau après:</span>
                      <span className="ml-2 font-medium">{collection.fill_level_after}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground pt-3 border-t">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {new Date(collection.collection_date).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {collection.issue_type && (
                    <div className="p-3 bg-destructive/10 rounded-lg">
                      <p className="text-sm font-medium text-destructive">
                        Type d'incident: {collection.issue_type}
                      </p>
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

export default AgentCollections;
