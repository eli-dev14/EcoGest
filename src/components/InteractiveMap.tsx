import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { supabase } from '@/integrations/supabase/client';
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

// Custom marker icons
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

const binIcon = createCustomIcon('#10b981', '🗑️');
const reportSubmittedIcon = createCustomIcon('#ef4444', '⚠️');
const reportInProgressIcon = createCustomIcon('#f59e0b', '🔧');
const reportResolvedIcon = createCustomIcon('#10b981', '✓');

interface Bin {
    id: string;
    latitude: number;
    longitude: number;
    fill_level: number;
    status: string;
    name: string;
}

interface Report {
    id: string;
    latitude: number;
    longitude: number;
    category: string;
    status: string;
    description: string;
    created_at: string;
}

interface InteractiveMapProps {
    height?: string;
    showControls?: boolean;
}

// Component to handle map centering on user location
function LocationMarker() {
    const [position, setPosition] = useState<[number, number] | null>(null);
    const map = useMap();

    useEffect(() => {
        map.locate().on('locationfound', (e) => {
            setPosition([e.latlng.lat, e.latlng.lng]);
            map.flyTo(e.latlng, 13);
        });
    }, [map]);

    return position === null ? null : (
        <Marker position={position}>
            <Popup>Vous êtes ici</Popup>
        </Marker>
    );
}

export const InteractiveMap = ({ height = '600px', showControls = true }: InteractiveMapProps) => {
    const [bins, setBins] = useState<Bin[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);

    // Default center (Paris, France - adjust to your city)
    const defaultCenter: [number, number] = [48.8566, 2.3522];

    useEffect(() => {
        fetchBinsAndReports();

        // Subscribe to real-time updates
        const binsSubscription = supabase
            .channel('bins-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bins' }, () => {
                fetchBins();
            })
            .subscribe();

        const reportsSubscription = supabase
            .channel('reports-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
                fetchReports();
            })
            .subscribe();

        return () => {
            binsSubscription.unsubscribe();
            reportsSubscription.unsubscribe();
        };
    }, []);

    const fetchBinsAndReports = async () => {
        setLoading(true);
        await Promise.all([fetchBins(), fetchReports()]);
        setLoading(false);
    };

    const fetchBins = async () => {
        const { data, error } = await supabase
            .from('bins')
            .select('*');

        if (error) {
            console.error('Error fetching bins:', error);
            return;
        }

        if (data) {
            setBins(data.map(bin => ({
                id: bin.id,
                latitude: bin.latitude,
                longitude: bin.longitude,
                fill_level: bin.fill_level,
                status: bin.status,
                name: bin.name,
            })));
        }
    };

    const fetchReports = async () => {
        const { data, error } = await supabase
            .from('reports')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching reports:', error);
            return;
        }

        if (data) {
            setReports(data.map(report => ({
                id: report.id,
                latitude: report.latitude,
                longitude: report.longitude,
                category: report.category,
                status: report.status,
                description: report.description,
                created_at: report.created_at,
            })));
        }
    };

    const getReportIcon = (status: string) => {
        switch (status) {
            case 'submitted':
                return reportSubmittedIcon;
            case 'in_progress':
            case 'assigned':
                return reportInProgressIcon;
            case 'resolved':
                return reportResolvedIcon;
            default:
                return reportSubmittedIcon;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'submitted':
                return 'Soumis';
            case 'in_progress':
                return 'En cours';
            case 'assigned':
                return 'Assigné';
            case 'resolved':
                return 'Résolu';
            default:
                return status;
        }
    };

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'illegal_dump':
                return 'Décharge sauvage';
            case 'overflowing_bin':
                return 'Poubelle débordante';
            case 'damaged_bin':
                return 'Poubelle endommagée';
            case 'other':
                return 'Autre';
            default:
                return type;
        }
    };

    if (loading) {
        return (
            <div
                className="w-full bg-muted rounded-lg flex items-center justify-center"
                style={{ height }}
            >
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Chargement de la carte...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full rounded-lg overflow-hidden" style={{ height }}>
            <MapContainer
                center={defaultCenter}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={showControls}
                zoomControl={showControls}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {showControls && <LocationMarker />}

                {/* Render bins */}
                {bins.map((bin) => (
                    <Marker
                        key={`bin-${bin.id}`}
                        position={[bin.latitude, bin.longitude]}
                        icon={binIcon}
                    >
                        <Popup>
                            <div className="p-2">
                                <h3 className="font-bold text-lg mb-2">🗑️ {bin.name}</h3>
                                <p className="text-sm mb-1">
                                    <strong>Niveau de remplissage:</strong> {bin.fill_level}%
                                </p>
                                <p className="text-sm">
                                    <strong>Statut:</strong>{' '}
                                    <span className={
                                        bin.status === 'operational' ? 'text-green-600' :
                                            bin.status === 'maintenance' ? 'text-orange-600' :
                                                'text-red-600'
                                    }>
                                        {bin.status === 'operational' ? 'Opérationnelle' :
                                            bin.status === 'maintenance' ? 'Maintenance' :
                                                'Hors service'}
                                    </span>
                                </p>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {/* Render reports */}
                {reports.map((report) => (
                    <Marker
                        key={`report-${report.id}`}
                        position={[report.latitude, report.longitude]}
                        icon={getReportIcon(report.status)}
                    >
                        <Popup>
                            <div className="p-2 min-w-[200px]">
                                <h3 className="font-bold text-lg mb-2">
                                    {getTypeLabel(report.category)}
                                </h3>
                                <p className="text-sm mb-1">
                                    <strong>Statut:</strong>{' '}
                                    <span className={
                                        report.status === 'resolved' ? 'text-green-600' :
                                            report.status === 'in_progress' || report.status === 'assigned' ? 'text-orange-600' :
                                                'text-red-600'
                                    }>
                                        {getStatusLabel(report.status)}
                                    </span>
                                </p>
                                <p className="text-sm mb-1">
                                    <strong>Description:</strong> {report.description}
                                </p>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Signalé le {new Date(report.created_at).toLocaleDateString('fr-FR')}
                                </p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};
