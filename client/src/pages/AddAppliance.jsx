import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { Save, ArrowLeft } from 'lucide-react';

const AddAppliance = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        model: '',
        serialNumber: '',
        purchaseDate: '',
        warrantyExpiry: '',
        manufacturer: '',
        terms: '',
        contact: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                name: formData.name,
                model: formData.model,
                serialNumber: formData.serialNumber,
                purchaseDate: formData.purchaseDate,
                warrantyExpiry: formData.warrantyExpiry,
                coverageDetails: {
                    manufacturer: formData.manufacturer,
                    terms: formData.terms,
                    contact: formData.contact
                }
            };

            await api.post('/appliances', payload);
            toast.success('Appliance added successfully');
            navigate('/');
        } catch (error) {
            toast.error('Failed to add appliance');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-400 hover:text-white mb-6">
                <ArrowLeft size={18} className="mr-1" /> Back
            </button>

            <div className="bg-surface border border-gray-800 rounded-2xl p-6 md:p-8">
                <h1 className="text-2xl font-bold mb-6">Add New Appliance</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Appliance Name *</label>
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Kitchen Fridge"
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Manufacturer</label>
                            <input
                                name="manufacturer"
                                value={formData.manufacturer}
                                onChange={handleChange}
                                placeholder="e.g. Samsung"
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Model Number</label>
                            <input
                                name="model"
                                value={formData.model}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Serial Number</label>
                            <input
                                name="serialNumber"
                                value={formData.serialNumber}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Purchase Date</label>
                            <input
                                type="date"
                                name="purchaseDate"
                                value={formData.purchaseDate}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-white cancel-calendar-invert"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-danger mb-1">Warranty Expiry *</label>
                            <input
                                type="date"
                                name="warrantyExpiry"
                                value={formData.warrantyExpiry}
                                onChange={handleChange}
                                className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-white"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Support Contact / Notes</label>
                        <textarea
                            name="contact"
                            value={formData.contact}
                            onChange={handleChange}
                            placeholder="Phone numbers, links, or policy numbers..."
                            rows="3"
                            className="w-full p-3 rounded-xl bg-background border border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-primary hover:bg-blue-600 font-bold shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2"
                    >
                        <Save size={20} />
                        {loading ? 'Saving...' : 'Save Appliance'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddAppliance;
