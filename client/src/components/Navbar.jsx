import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, LogOut, ScanLine, Smartphone } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    if (!user) return null; // Don't show navbar if not logged in (optional, or show public links)

    const isActive = (path) => location.pathname === path ? "text-primary bg-surface" : "text-gray-400 hover:text-white";

    return (
        <nav className="fixed bottom-0 md:top-0 md:bottom-auto w-full bg-background/80 backdrop-blur-md border-t md:border-b md:border-t-0 border-gray-800 z-50 h-16 flex items-center justify-between px-6">
            <div className="hidden md:flex items-center gap-2">
                <Smartphone className="w-6 h-6 text-primary" />
                <span className="font-bold text-lg tracking-tight">Warranty<span className="text-primary">Tracker</span></span>
            </div>

            <div className="flex w-full md:w-auto justify-around md:justify-end md:gap-6">
                <Link to="/" className={`p-2 rounded-lg transition list-none flex flex-col md:flex-row items-center gap-1 ${isActive('/')}`}>
                    <LayoutDashboard size={20} />
                    <span className="text-xs md:text-sm">Home</span>
                </Link>
                <Link to="/add" className={`p-2 rounded-lg transition list-none flex flex-col md:flex-row items-center gap-1 ${isActive('/add')}`}>
                    <PlusCircle size={20} />
                    <span className="text-xs md:text-sm">Add</span>
                </Link>
                <Link to="/scan" className={`p-2 rounded-lg transition list-none flex flex-col md:flex-row items-center gap-1 ${isActive('/scan')}`}>
                    <ScanLine size={20} />
                    <span className="text-xs md:text-sm">Scan</span>
                </Link>
                <button onClick={logout} className="p-2 rounded-lg text-gray-400 hover:text-danger hover:bg-surface transition flex flex-col md:flex-row items-center gap-1">
                    <LogOut size={20} />
                    <span className="text-xs md:text-sm">Exit</span>
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
