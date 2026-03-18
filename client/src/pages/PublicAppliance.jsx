import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { AlertTriangle, CheckCircle, Fingerprint } from 'lucide-react';

const PublicAppliance = () => {
    const { uniqueId } = useParams();
    const [appliance, setAppliance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAppliance = async () => {
            try {
                // Determine if uniqueId is UUID or MongoID. 
                // The route /appliance/:uniqueId handles both in frontend but backend differentiates via endpoint logic?
                // Wait, my backend public route is /api/appliances/:uniqueId
                // The frontend route /appliance/:id is protected for detail view.
                // I need to differentiate.
                // The QR code encodes: .../appliance/:uniqueId
                // So this page is trying to match that.

                const { data } = await api.get(`/appliances/${uniqueId}`);
                setAppliance(data);
            } catch (err) {
                setError('Appliance not found or invalid code.');
            } finally {
                setLoading(false);
            }
        };
        fetchAppliance();
    }, [uniqueId]);

    if (loading) return <div className="p-10 text-center">Loading info...</div>;
    if (error) return <div className="p-10 text-center text-danger">{error}</div>;

    const expiryDate = new Date(appliance.warrantyExpiry);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    return (
        <div className="max-w-md mx-auto p-6 bg-surface border border-gray-800 rounded-3xl mt-10 shadow-2xl">
            <div className="text-center mb-8">
                <div className="mx-auto w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
                    <Fingerprint size={32} />
                </div>
                <h1 className="text-2xl font-bold">{appliance.name}</h1>
                <p className="text-gray-400">{appliance.model}</p>
            </div>

            <div className={`p-4 rounded-xl border mb-6 flex items-center gap-3 ${daysLeft <= 0 ? 'bg-gray-800 border-gray-700 text-gray-400' : daysLeft <= 30 ? 'bg-warning/10 border-warning/20 text-warning' : 'bg-success/10 border-success/20 text-success'}`}>
                {daysLeft <= 0 ? <AlertTriangle size={24} /> : <CheckCircle size={24} />}
                <div>
                    <p className="font-bold">{daysLeft <= 0 ? 'Warranty Expired' : 'Warranty Active'}</p>
                    <p className="text-sm opacity-80">{daysLeft <= 0 ? `Expired on ${expiryDate.toLocaleDateString()}` : `${daysLeft} days remaining`}</p>
                </div>
            </div>

            <div className="space-y-4 mb-8">
                <div className="flex justify-between border-b border-gray-800 pb-2">
                    <span className="text-gray-500">Purchase Date</span>
                    <span>{new Date(appliance.purchaseDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between border-b border-gray-800 pb-2">
                    <span className="text-gray-500">Serial No</span>
                    <span className="font-mono">{appliance.serialNumber}</span>
                </div>
                <div>
                    <span className="text-gray-500 block mb-1">Support Contact</span>
                    <p className="text-sm">{appliance.coverageDetails?.contact || 'N/A'}</p>
                </div>
            </div>

            <Link to="/" className="block w-full text-center py-3 rounded-xl bg-secondary/20 hover:bg-secondary/30 text-white font-semibold transition">
                Log in to Manage
            </Link>
        </div>
    );
};

export default PublicAppliance;
