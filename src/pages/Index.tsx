import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { 
  Trash2, 
  MapPin, 
  TrendingUp, 
  Users, 
  Leaf,
  AlertCircle,
  BarChart3,
  Smartphone
} from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6 animate-fade-in">
              <Leaf className="h-5 w-5" />
              <span className="text-sm font-medium">Solution Intelligente pour Villes Durables</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              EcoGest
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 text-white/90 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              Optimisez la gestion des déchets urbains avec l'IoT et l'intelligence collective
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Button size="lg" variant="secondary" className="text-lg px-8" onClick={() => navigate('/auth')}>
                <Smartphone className="mr-2 h-5 w-5" />
                Commencer
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 border-white/30 text-white hover:bg-white/20" onClick={() => navigate('/auth')}>
                En savoir plus
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-glow/20 rounded-full blur-3xl"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Une Solution Complète
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              EcoGest combine IoT, cartographie temps réel et participation citoyenne pour une gestion optimale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-primary">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4">
                <Trash2 className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Poubelles Connectées</h3>
              <p className="text-muted-foreground">
                Suivi en temps réel du niveau de remplissage avec alertes automatiques
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-secondary">
              <div className="w-12 h-12 bg-gradient-secondary rounded-lg flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Carte Interactive</h3>
              <p className="text-muted-foreground">
                Visualisation en temps réel des poubelles et signalements sur carte
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-accent">
              <div className="w-12 h-12 bg-gradient-alert rounded-lg flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Participation Citoyenne</h3>
              <p className="text-muted-foreground">
                Les citoyens signalent les décharges sauvages et suivent leur résolution
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-l-4 border-l-success">
              <div className="w-12 h-12 bg-success rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Optimisation Routes</h3>
              <p className="text-muted-foreground">
                Planification intelligente des tournées pour réduire coûts et émissions
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">-30%</div>
              <p className="text-muted-foreground">Réduction des coûts opérationnels</p>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-secondary mb-2">-25%</div>
              <p className="text-muted-foreground">Émissions de CO₂ en moins</p>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-success mb-2">+40%</div>
              <p className="text-muted-foreground">Satisfaction citoyenne</p>
            </div>
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Pour Chaque Acteur</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Une interface adaptée à chaque rôle dans la chaîne de gestion
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="p-8 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mb-6 mx-auto">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-center mb-4">Citoyen</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Signaler décharges sauvages</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Consulter carte interactive</span>
                </li>
                <li className="flex items-start gap-2">
                  <BarChart3 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Suivre score de propreté</span>
                </li>
              </ul>
            </Card>

            <Card className="p-8 hover:shadow-xl transition-all duration-300 border-2 border-primary">
              <div className="w-16 h-16 bg-gradient-secondary rounded-full flex items-center justify-center mb-6 mx-auto">
                <Smartphone className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-center mb-4">Agent Municipal</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span>Navigation GPS intégrée</span>
                </li>
                <li className="flex items-start gap-2">
                  <Trash2 className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span>Validation des collectes</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span>Signalement d'incidents</span>
                </li>
              </ul>
            </Card>

            <Card className="p-8 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-alert rounded-full flex items-center justify-center mb-6 mx-auto">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-center mb-4">Administrateur</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <BarChart3 className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Tableaux de bord & KPIs</span>
                </li>
                <li className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Planification des tournées</span>
                </li>
                <li className="flex items-start gap-2">
                  <Users className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Gestion des utilisateurs</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à transformer la gestion des déchets de votre ville ?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Rejoignez les municipalités qui font confiance à EcoGest pour une ville plus propre et durable
          </p>
          <Button size="lg" variant="secondary" className="text-lg px-8" onClick={() => navigate('/auth')}>
            <Smartphone className="mr-2 h-5 w-5" />
            Demander une démo
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground/5 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center text-muted-foreground">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Leaf className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">EcoGest</span>
            </div>
            <p className="text-sm">
              Solution intelligente de gestion des déchets urbains
            </p>
            <p className="text-xs mt-4">
              © 2025 EcoGest. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
