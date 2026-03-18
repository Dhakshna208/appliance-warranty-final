import { useState, useEffect } from 'react';
import api from '../api/axios';
import ApplianceCard from '../components/ApplianceCard';
import { Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [appliances, setAppliances] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAppliances();
    }, []);

    const fetchAppliances = async () => {
        try {
            const { data } = await api.get('/appliances');
            // Sort by expiry date (soonest first)
            const sorted = data.sort((a, b) => new Date(a.warrantyExpiry) - new Date(b.warrantyExpiry));
            setAppliances(sorted);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <Loader className="animate-spin text-primary" size={40} />
        </div>
    );

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    My Appliances
                </h1>
                <p className="text-gray-400 mt-1">Manage your warranties and service logs.</p>
            </header>

            {appliances.length === 0 ? (
                <div className="text-center py-20 bg-surface/50 rounded-2xl border border-dashed border-gray-700">
                    <p className="text-gray-400 mb-4">No appliances tracked yet.</p>
                    <Link to="/add" className="px-6 py-2 bg-primary rounded-lg font-bold hover:bg-blue-600 transition">
                        Add Your First Appliance
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {appliances.map(app => (
                        <ApplianceCard key={app._id} appliance={app} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
