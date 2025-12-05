import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, User, Trash2, ExternalLink } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom marker icons (duplicated from InteractiveMap for consistency)
const createCustomIcon = (color: string, iconHtml: string) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div style="
                background-color: ${color};
                width: 32px;
                height: 32px;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <div style="transform: rotate(45deg); color: white; font-size: 16px;">
                    ${iconHtml}
                </div>
            </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });
};

const reportSubmittedIcon = createCustomIcon('#ef4444', '⚠️');
const reportInProgressIcon = createCustomIcon('#f59e0b', '🔧');
const reportResolvedIcon = createCustomIcon('#10b981', '✓');

const getReportIcon = (status: string) => {
    switch (status) {
        case 'submitted': return reportSubmittedIcon;
        case 'in_progress':
        case 'assigned': return reportInProgressIcon;
        case 'resolved': return reportResolvedIcon;
        default: return reportSubmittedIcon;
    }
};

interface ReportDetailDialogProps {
    report: any;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDelete: (reportId: string) => void;
}

export const ReportDetailDialog = ({ report, open, onOpenChange, onDelete }: ReportDetailDialogProps) => {
    if (!report) return null;

    const handleDelete = () => {
        if (confirm("Êtes-vous sûr de vouloir supprimer définitivement ce signalement ? Cette action est irréversible.")) {
            onDelete(report.id);
            onOpenChange(false);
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
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center justify-between gap-4">
                        <span>{report.title}</span>
                        <div className="flex gap-2">
                            <Badge {...getStatusBadge(report.status)}>
                                {getStatusBadge(report.status).label}
                            </Badge>
                            <Badge {...getPriorityBadge(report.priority)}>
                                {getPriorityBadge(report.priority).label}
                            </Badge>
                        </div>
                    </DialogTitle>
                    <DialogDescription>
                        Signalement #{report.id.slice(0, 8)} - Catégorie: {report.category}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div className="space-y-6">
                        {/* Photo */}
                        {report.photo_url ? (
                            <div className="rounded-lg overflow-hidden border shadow-sm">
                                <img
                                    src={report.photo_url}
                                    alt="Photo du signalement"
                                    className="w-full h-64 object-cover"
                                />
                            </div>
                        ) : (
                            <div className="h-64 bg-muted rounded-lg flex items-center justify-center border">
                                <span className="text-muted-foreground">Aucune photo fournie</span>
                            </div>
                        )}

                        {/* Details */}
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-semibold mb-2">Description</h3>
                                <p className="text-muted-foreground bg-muted/50 p-3 rounded-md">
                                    {report.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {report.profiles && (
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-medium">Auteur:</span>
                                        <span>{report.profiles.full_name}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span className="font-medium">Date:</span>
                                    <span>{new Date(report.created_at).toLocaleDateString('fr-FR')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Map */}
                        <div className="h-[300px] rounded-lg overflow-hidden border shadow-sm relative z-0">
                            <MapContainer
                                center={[report.latitude || 0, report.longitude || 0]}
                                zoom={15}
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <Marker
                                    position={[report.latitude || 0, report.longitude || 0]}
                                    icon={getReportIcon(report.status)}
                                >
                                    <Popup>{report.address || "Position du signalement"}</Popup>
                                </Marker>
                            </MapContainer>
                        </div>

                        {/* Location Details */}
                        <div className="space-y-4">
                            {report.address && (
                                <div className="flex items-start gap-2">
                                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                                    <div>
                                        <span className="font-medium block">Adresse estimée:</span>
                                        <span className="text-muted-foreground">{report.address}</span>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col gap-3">
                                <Button
                                    variant="outline"
                                    className="w-full gap-2"
                                    onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${report.latitude},${report.longitude}`, '_blank')}
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    Ouvrir dans Google Maps
                                </Button>

                                <Button
                                    variant="destructive"
                                    className="w-full gap-2"
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Supprimer définitivement
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="mt-6">
                    <Button variant="secondary" onClick={() => onOpenChange(false)}>
                        Fermer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
