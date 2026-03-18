import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { QRCodeCanvas } from 'qrcode.react';
import jsPDF from 'jspdf';
import { ArrowLeft, Printer, PenTool, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ApplianceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [appliance, setAppliance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [logForm, setLogForm] = useState({ issue: '', technician: '', cost: '', notes: '' });
    const qrRef = useRef();

    useEffect(() => {
        const fetchAppliance = async () => {
            try {
                const { data } = await api.get(`/appliances/detail/${id}`);
                setAppliance(data);
            } catch (error) {
                toast.error('Failed to load appliance');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchAppliance();
    }, [id, navigate]);

    const handlePrintQR = () => {
        const canvas = qrRef.current.querySelector('canvas');
        const imgData = canvas.toDataURL('image/png');

        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'in',
            format: [2, 1] // 2x1 inch label
        });

        doc.addImage(imgData, 'PNG', 0.1, 0.1, 0.8, 0.8);
        doc.setFontSize(8);
        doc.text(appliance.name.substring(0, 20), 1, 0.3);
        doc.setFontSize(6);
        doc.text(`ID: ${appliance.uniqueId.substring(0, 8)}...`, 1, 0.5);
        doc.text(`Scan for Service`, 1, 0.7);

        doc.save(`${appliance.name}_QR.pdf`);
    };

    const handleAddLog = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.patch(`/appliances/${id}`, { serviceLog: logForm });
            setAppliance(data);
            setLogForm({ issue: '', technician: '', cost: '', notes: '' });
            toast.success('Service log added');
        } catch (error) {
            toast.error('Failed to add log');
        }
    };

    if (loading) return <div>Loading...</div>;

    const expiryDate = new Date(appliance.warrantyExpiry);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    // Public Scan URL
    const scanUrl = `${window.location.origin}/appliance/${appliance.uniqueId}`;

    return (
        <div className="space-y-6">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-400 hover:text-white">
                <ArrowLeft size={18} className="mr-1" /> Back to Dashboard
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-surface rounded-2xl p-6 border border-gray-800">
                        <div className="flex justify-between items-start">
                            <h1 className="text-3xl font-bold">{appliance.name}</h1>
                            <div className={`px-4 py-1 rounded-full text-sm font-bold border flex items-center gap-2 ${daysLeft <= 7 ? 'bg-danger/20 text-danger border-danger/20' : 'bg-success/20 text-success border-success/20'}`}>
                                {daysLeft <= 0 ? <AlertTriangle size={16} /> : <CheckCircle size={16} />}
                                {daysLeft <= 0 ? 'Expired' : `${daysLeft} Days Left`}
                            </div>
                        </div>
                        <p className="text-gray-400 mt-1">{appliance.model} • {appliance.serialNumber}</p>

                        <div className="grid grid-cols-2 gap-4 mt-6 p-4 bg-background/50 rounded-xl">
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Purchase Date</p>
                                <p>{new Date(appliance.purchaseDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Warranty Expiry</p>
                                <p className={daysLeft <= 7 ? 'text-danger font-bold' : ''}>{expiryDate.toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Manufacturer</p>
                                <p>{appliance.coverageDetails?.manufacturer || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Contact</p>
                                <p>{appliance.coverageDetails?.contact || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Service History */}
                    <div className="bg-surface rounded-2xl p-6 border border-gray-800">
                        <h2 className="text-xl font-bold mb-4">Service History</h2>
                        <div className="space-y-4">
                            {appliance.serviceHistory.map((log, i) => (
                                <div key={i} className="p-4 rounded-xl bg-background border border-gray-800 flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold">{log.issue}</h4>
                                        <p className="text-sm text-gray-400">{log.technician} • {log.notes}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-mono text-gray-400">{new Date(log.date).toLocaleDateString()}</p>
                                        {log.cost && <p className="font-bold text-success">${log.cost}</p>}
                                    </div>
                                </div>
                            ))}
                            {appliance.serviceHistory.length === 0 && <p className="text-gray-500">No service records yet.</p>}
                        </div>

                        {/* Add Log Form */}
                        <form onSubmit={handleAddLog} className="mt-6 pt-6 border-t border-gray-800">
                            <h3 className="text-sm font-bold uppercase text-gray-500 mb-3">Log New Service</h3>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <input placeholder="Issue (e.g. Filter changed)" value={logForm.issue} onChange={e => setLogForm({ ...logForm, issue: e.target.value })} className="p-2 rounded bg-background border border-gray-700" required />
                                <input placeholder="Technician / Company" value={logForm.technician} onChange={e => setLogForm({ ...logForm, technician: e.target.value })} className="p-2 rounded bg-background border border-gray-700" />
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <input placeholder="Cost ($)" type="number" value={logForm.cost} onChange={e => setLogForm({ ...logForm, cost: e.target.value })} className="p-2 rounded bg-background border border-gray-700" />
                                <input placeholder="Notes" value={logForm.notes} onChange={e => setLogForm({ ...logForm, notes: e.target.value })} className="p-2 rounded bg-background border border-gray-700" />
                            </div>
                            <button type="submit" className="w-full py-2 bg-secondary/20 text-blue-400 hover:bg-secondary/30 rounded-lg flex justify-center items-center gap-2">
                                <PenTool size={16} /> Add Record
                            </button>
                        </form>
                    </div>
                </div>

                {/* Sidebar / QR */}
                <div className="space-y-6">
                    <div className="bg-surface rounded-2xl p-6 border border-gray-800 text-center">
                        <div className="flex justify-center mb-4" ref={qrRef}>
                            <div className="p-2 bg-white rounded-lg">
                                <QRCodeCanvas value={scanUrl} size={150} />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mb-4 break-all">{scanUrl}</p>
                        <button onClick={handlePrintQR} className="w-full py-3 bg-primary hover:bg-blue-600 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2">
                            <Printer size={20} /> Print Sticker
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplianceDetail;
