import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AlertCircle, MapPin, TrendingUp, FileText, Plus, Leaf, Users, BarChart3, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { InteractiveMap } from '@/components/InteractiveMap';

const CitizenHome = () => {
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
                {/* Hero Section with Image */}
                <section className="relative overflow-hidden py-20 md:py-32">
                    {/* Background Image */}
                    <div
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: "url('/hero-citizen.jpg')" }}
                    >
                        {/* Overlay for better text readability */}
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/70 to-secondary/80"></div>
                    </div>

                    <div className="container mx-auto px-4 relative z-10">
                        <div className="max-w-4xl mx-auto text-center text-white">
                            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6 animate-fade-in">
                                <Leaf className="h-5 w-5" />
                                <span className="text-sm font-medium">Espace Citoyen</span>
                            </div>

                            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
                                Bienvenue {user?.email?.split('@')[0]}
                            </h1>

                            <p className="text-xl md:text-2xl mb-8 text-white/90 animate-fade-in" style={{ animationDelay: "0.2s" }}>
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
                </section>

                {/* Main Content with proper spacing */}
                <div className="container mx-auto px-4 py-12 space-y-12">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="border-l-4 border-l-primary hover:shadow-lg transition-shadow bg-card">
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

                        <Card className="border-l-4 border-l-alert-warning hover:shadow-lg transition-shadow bg-card">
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

                        <Card className="border-l-4 border-l-success hover:shadow-lg transition-shadow bg-card">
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

                    {/* Interactive Map Preview */}
                    <Card className="overflow-hidden">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-2xl">Carte interactive</CardTitle>
                                    <CardDescription className="mt-2">
                                        Visualisez les poubelles et signalements en temps réel
                                    </CardDescription>
                                </div>
                                <Button onClick={() => navigate('/citizen/map')} variant="outline">
                                    Voir en plein écran
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <InteractiveMap height="400px" showControls={false} />
                        </CardContent>
                    </Card>

                    {/* Features Section */}
                    <div>
                        <h2 className="text-2xl font-bold text-foreground mb-6">Actions rapides</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4">
                                        <AlertCircle className="h-6 w-6 text-white" />
                                    </div>
                                    <CardTitle>Signaler un problème</CardTitle>
                                    <CardDescription>
                                        Décharge sauvage, poubelle débordante... Signalez les problèmes de votre quartier
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => navigate('/citizen/reports')}
                                    >
                                        Créer un signalement
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 bg-gradient-secondary rounded-lg flex items-center justify-center mb-4">
                                        <MapPin className="h-6 w-6 text-white" />
                                    </div>
                                    <CardTitle>Carte interactive</CardTitle>
                                    <CardDescription>
                                        Consultez la carte des poubelles et des signalements en temps réel
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => navigate('/citizen/map')}
                                    >
                                        Voir la carte
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <CardHeader>
                                    <div className="w-12 h-12 bg-gradient-alert rounded-lg flex items-center justify-center mb-4">
                                        <BarChart3 className="h-6 w-6 text-white" />
                                    </div>
                                    <CardTitle>Mes signalements</CardTitle>
                                    <CardDescription>
                                        Suivez l'état de vos signalements et leur résolution
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => navigate('/citizen/reports')}
                                    >
                                        Voir mes signalements
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Impact Card */}
                    <Card className="bg-gradient-primary text-white">
                        <CardHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <Users className="h-8 w-8" />
                                <CardTitle className="text-2xl">Votre impact compte</CardTitle>
                            </div>
                            <CardDescription className="text-white/80 text-base">
                                Chaque signalement contribue à améliorer la propreté de notre ville
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-white/90 mb-6">
                                Grâce à la participation citoyenne, nous avons pu améliorer la gestion des déchets
                                et créer un environnement urbain plus sain pour tous. Votre engagement fait la différence !
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="text-center p-4 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <div className="text-3xl font-bold mb-1">+40%</div>
                                    <div className="text-sm text-white/80">Satisfaction citoyenne</div>
                                </div>
                                <div className="text-center p-4 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <div className="text-3xl font-bold mb-1">-25%</div>
                                    <div className="text-sm text-white/80">Émissions de CO₂</div>
                                </div>
                                <div className="text-center p-4 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <div className="text-3xl font-bold mb-1">-30%</div>
                                    <div className="text-sm text-white/80">Coûts opérationnels</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
};

export default CitizenHome;

