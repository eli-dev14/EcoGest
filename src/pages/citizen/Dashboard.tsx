import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AlertCircle, MapPin, TrendingUp, FileText, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    const { data: reports } = await supabase
      .from('reports')
      .select('*')
      .eq('user_id', user?.id);

    if (reports) {
      setStats({
        totalReports: reports.length,
        pendingReports: reports.filter(r => r.status === 'submitted' || r.status === 'in_progress').length,
        resolvedReports: reports.filter(r => r.status === 'resolved').length,
      });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-hero py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center text-white">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4 animate-fade-in">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm font-medium">Espace Citoyen</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-bold mb-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
                Bienvenue {user?.email?.split('@')[0]}
              </h1>

              <p className="text-lg md:text-xl mb-6 text-white/90 animate-fade-in" style={{ animationDelay: "0.2s" }}>
                Ensemble, contribuons à une ville plus propre et durable
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
                <Button size="lg" variant="secondary" className="text-lg px-8 gap-2" onClick={() => navigate('/citizen/reports')}>
                  <Plus className="h-5 w-5" />
                  Nouveau signalement
                </Button>
                <Button size="lg" variant="outline" className="text-lg px-8 gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20" onClick={() => navigate('/citizen/map')}>
                  <MapPin className="h-5 w-5" />
                  Voir la carte
                </Button>
              </div>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-10 left-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-primary-glow/20 rounded-full blur-3xl"></div>
        </section>

        {/* Main Content */}
        <div className="container mx-auto p-6 space-y-6 -mt-8">


          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-l-primary hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Signalements
                  </CardTitle>
                  <FileText className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.totalReports}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-alert-warning hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    En cours
                  </CardTitle>
                  <AlertCircle className="h-5 w-5 text-alert-warning" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.pendingReports}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-success hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Résolus
                  </CardTitle>
                  <TrendingUp className="h-5 w-5 text-success" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.resolvedReports}</div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>Accédez rapidement aux fonctionnalités principales</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-auto py-6 flex-col gap-3 border-2 hover:border-primary hover:bg-primary/5"
                onClick={() => navigate('/citizen/reports')}
              >
                <AlertCircle className="h-8 w-8 text-primary" />
                <div className="text-center">
                  <div className="font-semibold">Signaler un problème</div>
                  <div className="text-sm text-muted-foreground">Décharge sauvage, poubelle débordante...</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto py-6 flex-col gap-3 border-2 hover:border-secondary hover:bg-secondary/5"
                onClick={() => navigate('/citizen/map')}
              >
                <MapPin className="h-8 w-8 text-secondary" />
                <div className="text-center">
                  <div className="font-semibold">Voir la carte</div>
                  <div className="text-sm text-muted-foreground">Localiser les poubelles et signalements</div>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-gradient-primary text-white">
            <CardHeader>
              <CardTitle>Ensemble pour une ville plus propre</CardTitle>
              <CardDescription className="text-white/80">
                Votre participation aide à améliorer la propreté de votre quartier
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-white/90">
                Chaque signalement compte ! Notre équipe traite vos demandes rapidement
                pour maintenir un environnement urbain sain et agréable.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default CitizenDashboard;
