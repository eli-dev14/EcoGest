import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Trash2, AlertCircle } from 'lucide-react';
import { InteractiveMap } from '@/components/InteractiveMap';

const CitizenMap = () => {
  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Carte interactive</h1>
          <p className="text-muted-foreground mt-1">
            Visualisez les poubelles et signalements en temps réel
          </p>
        </div>

        {/* Interactive Map */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <InteractiveMap height="600px" showControls={true} />
          </CardContent>
        </Card>

        {/* Legend */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <Trash2 className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">Poubelles</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Localisez toutes les poubelles connectées de votre quartier
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-destructive/20 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <CardTitle className="text-base">Signalements</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Consultez les problèmes signalés par les citoyens
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary/20 rounded-full flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-secondary" />
                </div>
                <CardTitle className="text-base">Votre position</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Trouvez les points de collecte les plus proches de vous
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default CitizenMap;
