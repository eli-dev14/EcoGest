import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';

const CreateBin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    waste_type: 'general',
    latitude: '',
    longitude: '',
    district: '',
    fill_level: '0',
    battery_level: '100',
    status: 'active',
    priority: 'normal',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('bins')
      .insert([{
        name: formData.name,
        waste_type: formData.waste_type,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        district: formData.district || null,
        fill_level: parseInt(formData.fill_level),
        battery_level: parseInt(formData.battery_level),
        status: formData.status,
        priority: formData.priority,
      }]);

    setLoading(false);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la poubelle",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Succès",
        description: "Poubelle ajoutée avec succès",
      });
      navigate('/admin/bins');
    }
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin/bins')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Ajouter une poubelle</h1>
            <p className="text-muted-foreground mt-1">
              Enregistrer une nouvelle poubelle connectée
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations de la poubelle</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Ex: Poubelle Centre-01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="waste_type">Type de déchet *</Label>
                  <Select value={formData.waste_type} onValueChange={(value) => setFormData({ ...formData, waste_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Général</SelectItem>
                      <SelectItem value="recyclable">Recyclable</SelectItem>
                      <SelectItem value="organic">Organique</SelectItem>
                      <SelectItem value="glass">Verre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude *</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    required
                    placeholder="Ex: 33.5731"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude *</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    required
                    placeholder="Ex: -7.5898"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="district">Quartier</Label>
                  <Input
                    id="district"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="Ex: Centre-Ville"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fill_level">Niveau de remplissage (%)</Label>
                  <Input
                    id="fill_level"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.fill_level}
                    onChange={(e) => setFormData({ ...formData, fill_level: e.target.value })}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="battery_level">Niveau de batterie (%)</Label>
                  <Input
                    id="battery_level"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.battery_level}
                    onChange={(e) => setFormData({ ...formData, battery_level: e.target.value })}
                    placeholder="100"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Ajout...' : 'Ajouter la poubelle'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/admin/bins')}>
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateBin;
