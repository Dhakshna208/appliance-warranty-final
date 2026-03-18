import { useNavigate } from 'react-router-dom';
import { Calendar, AlertTriangle, CheckCircle, QrCode } from 'lucide-react';

const ApplianceCard = ({ appliance }) => {
    const navigate = useNavigate();
    const expiryDate = new Date(appliance.warrantyExpiry);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    let statusColor = 'text-success';
    let StatusIcon = CheckCircle;
    let badgeBg = 'bg-success/10 border-success/20';
    let badgeText = 'text-success';

    if (daysLeft < 0) {
        statusColor = 'text-gray-500';
        StatusIcon = AlertTriangle; // Or something else for expired
        badgeBg = 'bg-gray-700/50 border-gray-600';
        badgeText = 'text-gray-400';
    } else if (daysLeft <= 7) {
        statusColor = 'text-danger';
        StatusIcon = AlertTriangle;
        badgeBg = 'bg-danger/10 border-danger/20';
        badgeText = 'text-danger';
    } else if (daysLeft <= 30) {
        statusColor = 'text-warning';
        badgeBg = 'bg-warning/10 border-warning/20';
        badgeText = 'text-warning';
    }

    return (
        <div
            onClick={() => navigate(`/appliance-detail/${appliance._id}`)}
            className="group relative p-5 rounded-2xl bg-surface border border-gray-800 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer overflow-hidden"
        >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition">
                <QrCode size={64} />
            </div>

            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-lg text-white group-hover:text-primary transition">{appliance.name}</h3>
                    <p className="text-sm text-gray-400">{appliance.model}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${badgeBg} ${badgeText}`}>
                    <StatusIcon size={12} />
                    {daysLeft < 0 ? 'Expired' : `${daysLeft} days left`}
                </div>
            </div>

            <div className="space-y-2 mt-auto">
                <div className="flex items-center text-sm text-gray-400 gap-2">
                    <Calendar size={14} />
                    <span>Expires: {expiryDate.toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    );
};

export default ApplianceCard;
