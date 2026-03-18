import { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';

const ScanQR = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);

        function onScanSuccess(decodedText, decodedResult) {
            // Handle success: redirect to the URL scanned
            // Check if it is our app URL
            if (decodedText.includes('/appliance/')) {
                // Extract uniqueId or just go to URL if it matches current domain
                // If it is a full URL, we might need to parse relative path if we are in SPA
                // Or just window.location.href = decodedText

                // If the QR contains the full URL: https://app.com/appliance/:uuid
                // We want to navigate to /appliance/:uuid internally

                try {
                    const url = new URL(decodedText);
                    const path = url.pathname;
                    if (path.startsWith('/appliance/')) {
                        scanner.clear();
                        navigate(path);
                    } else {
                        alert("Invalid QR Code for this app");
                    }
                } catch (e) {
                    // Maybe relative path?
                    if (decodedText.startsWith('/appliance/')) {
                        scanner.clear();
                        navigate(decodedText);
                    }
                }
            } else {
                console.warn(`Code scanned = ${decodedText}`);
            }
        }

        function onScanFailure(error) {
            // handle scan failure, usually better to ignore and keep scanning.
            // console.warn(`Code scan error = ${error}`);
        }

        return () => {
            scanner.clear().catch(error => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };
    }, [navigate]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h1 className="text-2xl font-bold mb-6">Scan Usage Sticker</h1>
            <div id="reader" className="w-full max-w-sm overflow-hidden rounded-2xl border-2 border-primary shadow-2xl shadow-primary/20 bg-black"></div>
            <p className="mt-4 text-gray-400 text-sm px-8 text-center">
                Point your camera at the QR code on your appliance to view details.
            </p>
        </div>
    );
};

export default ScanQR;
