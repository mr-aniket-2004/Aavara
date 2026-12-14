import { jsPDF } from 'jspdf';
import { useState } from 'react';

// Your array of scrapbook pages (order matters!)
const scrapbookPages = [
    { id: 1, title: 'Chasing Horizons - Pune Loop', image: '/Scrapbook/Page1.jpg', Update_date: '10-November-2026' },
    { id: 2, title: 'Lohgad Fort - The Iron Fort ', image: '/Scrapbook/Page2.webp', Update_date: '13-December-2026' },

];

export default function Scrapbook() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    // Function to compile images into a single printable PDF (Portrait A4)
    const handleExportPDF = async () => {
        setIsGenerating(true);

        // Create a portrait A4 document (210mm x 297mm)
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        for (let i = 0; i < scrapbookPages.length; i++) {
            const page = scrapbookPages[i];

            // Add a new PDF page for items after the first one
            if (i > 0) pdf.addPage();

            // Load image asynchronously to ensure it renders cleanly into PDF
            await new Promise((resolve) => {
                const img = new Image();
                img.src = page.image;
                img.onload = () => {
                    pdf.addImage(img, 'PNG', 0, 0, pdfWidth, pdfHeight);
                    resolve();
                };
            });
        }

        // Save/Download the compiled PDF file
        pdf.save('Aavara-Travel-Scrapbook-Portrait.pdf');
        setIsGenerating(false);
    };

    return (
        <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {/* Header & Export Button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="font-serif text-3xl font-bold text-ink-900">Travel Scrapbook</h1>
                    <p className="text-ink-600 mt-1">A visual archive of my rides and trails.</p>
                </div>

                <button
                    onClick={handleExportPDF}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium px-5 py-2.5 rounded-lg transition-colors shadow-sm disabled:opacity-50"
                >
                    {isGenerating ? 'Compiling PDF...' : '📄 Download Printable Book (PDF)'}
                </button>
            </div>

            {/* Pages Grid Display (3 per row on lg screens) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {scrapbookPages.map((page, index) => (
                    <div key={page.id} className="bg-cream-100 p-3 rounded-lg shadow-md flex flex-col justify-between">
                        <div
                            /* Changed aspect-[3/4] to aspect-[1/1.414] to match exact A4 portrait ratio */
                            className="w-full aspect-[1/1.414] rounded overflow-hidden bg-cream-200 cursor-pointer"
                            onClick={() => setSelectedImage(page)}
                        >
                            <img
                                src={page.image}
                                alt={page.title}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                        </div>
                        <div className="flex items-center justify-between mt-3 px-1 text-ink-700 font-serif text-sm">
                            <div className="flex flex-col">
                                <span className="font-medium text-ink-900">{page.title}</span>
                                <span className="text-xs text-ink-500 mt-0.5">{page.Update_date}</span>
                            </div>
                            <span className="text-xs text-ink-500 shrink-0">Page {index + 1}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Lightbox Pop-up Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
                    onClick={() => setSelectedImage(null)}
                >
                    <div
                        className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-10 right-0 text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
                            aria-label="Close modal"
                        >
                            ✕ Close
                        </button>
                        <img
                            src={selectedImage.image}
                            alt={selectedImage.title}
                            className="max-h-[80vh] w-auto object-contain rounded-lg shadow-2xl"
                        />
                        <p className="text-white font-serif mt-3 text-lg">{selectedImage.title}</p>
                    </div>
                </div>
            )}
        </div>
    );
}