import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Plus, FileText, Loader2, MapPin, Camera, Upload, Pencil, Trash2, Locate } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const CitizenReports = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    address: '',
    latitude: 0,
    longitude: 0,
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');

  useEffect(() => {
    fetchReports();
  }, [user]);

  const fetchReports = async () => {
    const { data } = await supabase
      .from('reports')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    setReports(data || []);
  };

  const handleDelete = async (reportId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce signalement ?')) return;

    const { error } = await supabase
      .from('reports')
      .delete()
      .eq('id', reportId);

    if (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer le signalement',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Supprimé',
        description: 'Signalement supprimé avec succès',
      });
      fetchReports();
    }
  };

  const handleEdit = (report: any) => {
    setEditingReportId(report.id);
    setFormData({
      title: report.title,
      description: report.description,
      category: report.category,
      address: report.address || '',
      latitude: report.latitude || 0,
      longitude: report.longitude || 0,
    });
    setPhotoPreview(report.photo_url || '');
    setIsDialogOpen(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationDetection = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Erreur',
        description: "La géolocalisation n'est pas supportée par votre navigateur",
        variant: 'destructive',
      });
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
        setIsLocating(false);
        toast({
          title: 'Succès',
          description: 'Position actuelle détectée',
        });
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = "Impossible de récupérer votre position";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = "Vous avez refusé l'accès à la localisation";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "La position n'est pas disponible";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "La demande de localisation a expiré";
        }

        toast({
          title: 'Erreur',
          description: errorMessage,
          variant: 'destructive',
        });
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let photoUrl = photoPreview; // Keep existing photo URL if not changed

      // Upload photo if present
      if (photoFile && user) {
        const fileExt = photoFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('reports')
          .upload(fileName, photoFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('reports')
          .getPublicUrl(fileName);

        photoUrl = urlData.publicUrl;
      }

      const reportData = {
        ...formData,
        latitude: formData.latitude || 0,
        longitude: formData.longitude || 0,
        photo_url: photoUrl,
      };

      let error;

      if (editingReportId) {
        // Update existing report
        const result = await supabase
          .from('reports')
          .update(reportData)
          .eq('id', editingReportId)
          .eq('user_id', user?.id); // Make sure user owns the report
        error = result.error;
      } else {
        // Create new report
        const result = await supabase.from('reports').insert({
          ...reportData,
          user_id: user?.id,
        });
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: editingReportId ? 'Signalement modifié' : 'Signalement créé',
        description: editingReportId 
          ? 'Votre signalement a été modifié avec succès.'
          : 'Votre signalement a été enregistré avec succès.',
      });

      setIsDialogOpen(false);
      setEditingReportId(null);
      setFormData({
        title: '',
        description: '',
        category: '',
        address: '',
        latitude: 0,
        longitude: 0,
      });
      setPhotoFile(null);
      setPhotoPreview('');
      fetchReports();
    } catch (error: any) {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      submitted: { variant: 'secondary', label: 'Soumis' },
      in_progress: { variant: 'default', label: 'En cours' },
      resolved: { variant: 'outline', label: 'Résolu' },
    };
    return variants[status] || variants.submitted;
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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Mes signalements</h1>
            <p className="text-muted-foreground mt-1">
              Gérez et suivez vos signalements
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              // Reset form when closing
              setEditingReportId(null);
              setFormData({
                title: '',
                description: '',
                category: '',
                address: '',
                latitude: 0,
                longitude: 0,
              });
              setPhotoFile(null);
              setPhotoPreview('');
            }
          }}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Plus className="h-5 w-5" />
                Nouveau signalement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingReportId ? 'Modifier le signalement' : 'Créer un signalement'}</DialogTitle>
                <DialogDescription>
                  {editingReportId ? 'Modifiez les informations de votre signalement' : 'Signalez un problème de propreté dans votre quartier'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre</Label>
                  <Input
                    id="title"
                    placeholder="Ex: Décharge sauvage rue Victor Hugo"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Catégorie</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="illegal_dump">Décharge sauvage</SelectItem>
                      <SelectItem value="overflowing_bin">Poubelle débordante</SelectItem>
                      <SelectItem value="damaged_bin">Poubelle endommagée</SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adresse</Label>
                  <Input
                    id="address"
                    placeholder="Ex: 123 Rue de la République"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Décrivez le problème en détail..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="photo">Photo (optionnel)</Label>
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => document.getElementById('photo-upload')?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Choisir une photo
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => document.getElementById('photo-camera')?.click()}
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Prendre une photo
                      </Button>
                    </div>
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    <input
                      id="photo-camera"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    {photoPreview && (
                      <div className="relative w-full h-48 rounded-lg overflow-hidden border">
                        <img
                          src={photoPreview}
                          alt="Aperçu"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Localisation</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleLocationDetection}
                      disabled={isLocating}
                      className="h-8 gap-2"
                    >
                      {isLocating ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Locate className="h-3 w-3" />
                      )}
                      Ma position
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="latitude" className="text-xs text-muted-foreground">Latitude</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        placeholder="0.0"
                        value={formData.latitude || ''}
                        onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="longitude" className="text-xs text-muted-foreground">Longitude</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        placeholder="0.0"
                        value={formData.longitude || ''}
                        onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingReportId ? 'Modification...' : 'Création...'}
                    </>
                  ) : (
                    editingReportId ? 'Modifier le signalement' : 'Créer le signalement'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Reports List */}
        <div className="space-y-4">
          {reports.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucun signalement</p>
                <p className="text-muted-foreground text-center mb-4">
                  Vous n'avez pas encore créé de signalement
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Créer mon premier signalement
                </Button>
              </CardContent>
            </Card>
          ) : (
            reports.map((report) => (
              <Card key={report.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{report.title}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge {...getStatusBadge(report.status)}>
                          {getStatusBadge(report.status).label}
                        </Badge>
                        <Badge {...getPriorityBadge(report.priority)}>
                          {getPriorityBadge(report.priority).label}
                        </Badge>
                        <Badge variant="outline">{report.category}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleEdit(report)}
                        disabled={report.status === 'resolved'}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDelete(report.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{report.description}</p>
                  {report.photo_url && (
                    <div className="mb-4 rounded-lg overflow-hidden border">
                      <img
                        src={report.photo_url}
                        alt="Photo du signalement"
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  )}
                  {report.address && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{report.address}</span>
                    </div>
                  )}
                  <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Créé le {new Date(report.created_at).toLocaleDateString('fr-FR')}
                    </span>
                    {report.resolved_at && (
                      <span className="text-success">
                        Résolu le {new Date(report.resolved_at).toLocaleDateString('fr-FR')}
                      </span>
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

export default CitizenReports;
