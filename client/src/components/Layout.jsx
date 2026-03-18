import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { Toaster } from 'react-hot-toast';

const Layout = () => {
    return (
        <div className="min-h-screen bg-background text-white pb-20 md:pb-0 md:pt-16">
            <Navbar />
            <main className="container mx-auto px-4 py-6">
                <Outlet />
            </main>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#1e293b',
                        color: '#fff',
                        border: '1px solid #334155'
                    }
                }}
            />
        </div>
    );
};

export default Layout;
