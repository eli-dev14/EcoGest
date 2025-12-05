import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { FileText, MapPin, Calendar, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ReportDetailDialog } from '@/components/ReportDetailDialog';

const AgentReports = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    const { data } = await supabase
      .from('reports')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false });

    setReports(data || []);
  };

  const updateReportStatus = async (reportId: string, newStatus: string) => {
    const { error } = await supabase
      .from('reports')
      .update({
        status: newStatus,
        ...(newStatus === 'resolved' && { resolved_at: new Date().toISOString() })
      })
      .eq('id', reportId);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Succès",
        description: "Statut mis à jour avec succès",
      });
      fetchReports();
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    const { error } = await supabase
      .from('reports')
      .delete()
      .eq('id', reportId);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le signalement",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Succès",
        description: "Signalement supprimé définitivement",
      });
      fetchReports();
      setIsDialogOpen(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string; color: string }> = {
      submitted: { variant: 'secondary', label: 'Soumis', color: 'border-l-secondary' },
      in_progress: { variant: 'default', label: 'En cours', color: 'border-l-primary' },
      resolved: { variant: 'outline', label: 'Résolu', color: 'border-l-success' },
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Signalements citoyens</h1>
            <p className="text-muted-foreground mt-1">
              {reports.length} signalement{reports.length > 1 ? 's' : ''} reçu{reports.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-secondary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Soumis
                </CardTitle>
                <FileText className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {reports.filter(r => r.status === 'submitted').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  En cours
                </CardTitle>
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {reports.filter(r => r.status === 'in_progress').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-success">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Résolus
                </CardTitle>
                <FileText className="h-5 w-5 text-success" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {reports.filter(r => r.status === 'resolved').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reports list */}
        <div className="space-y-4">
          {reports.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Aucun signalement</p>
                <p className="text-muted-foreground text-center">
                  Les signalements citoyens apparaîtront ici
                </p>
              </CardContent>
            </Card>
          ) : (
            reports.map((report) => (
              <Card
                key={report.id}
                className={`hover:shadow-lg transition-shadow border-l-4 ${getStatusBadge(report.status).color} cursor-pointer`}
                onClick={() => {
                  setSelectedReport(report);
                  setIsDialogOpen(true);
                }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{report.title}</CardTitle>
                        <div className="flex flex-wrap gap-2 items-center">
                          <Badge {...getPriorityBadge(report.priority)}>
                            {getPriorityBadge(report.priority).label}
                          </Badge>
                          <Badge variant="outline">{report.category}</Badge>
                          <Select
                            value={report.status}
                            onValueChange={(value) => updateReportStatus(report.id, value)}
                          >
                            <SelectTrigger className="w-[150px]" onClick={(e) => e.stopPropagation()}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="submitted">Soumis</SelectItem>
                              <SelectItem value="in_progress">En cours</SelectItem>
                              <SelectItem value="resolved">Terminé</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">{report.description}</p>

                  {report.photo_url && (
                    <div className="rounded-lg overflow-hidden border">
                      <img
                        src={report.photo_url}
                        alt="Photo du signalement"
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {report.profiles && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        <span>Signalé par: {report.profiles.full_name}</span>
                      </div>
                    )}

                    {report.address && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{report.address}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Créé le {new Date(report.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {report.resolved_at && (
                      <div className="flex items-center gap-2 text-success">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Résolu le {new Date(report.resolved_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  {report.resolution_comment && (
                    <div className="p-3 bg-success/10 rounded-lg">
                      <p className="text-sm font-medium text-success mb-1">Commentaire de résolution:</p>
                      <p className="text-sm text-muted-foreground">{report.resolution_comment}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <ReportDetailDialog
        report={selectedReport}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onDelete={handleDeleteReport}
      />
    </Layout>
  );
};

export default AgentReports;
