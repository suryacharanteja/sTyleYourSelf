/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo } from 'react';
import type { WardrobeItem } from '../types';
import { UploadCloudIcon, CheckCircleIcon, EditIcon } from './icons';

interface WardrobePanelProps {
  onGarmentSelect: (garmentFile: File, garmentInfo: WardrobeItem) => void;
  activeGarmentIds: string[];
  isLoading: boolean;
  wardrobe: WardrobeItem[];
  onStartEdit: (item: WardrobeItem) => void;
}

// Helper to convert image URL to a File object using a canvas to bypass potential CORS issues.
const urlToFile = (url: string, filename: string): Promise<File> => {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.setAttribute('crossOrigin', 'anonymous');

        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Could not get canvas context.'));
            }
            ctx.drawImage(image, 0, 0);

            canvas.toBlob((blob) => {
                if (!blob) {
                    return reject(new Error('Canvas toBlob failed.'));
                }
                const mimeType = blob.type || 'image/png';
                const file = new File([blob], filename, { type: mimeType });
                resolve(file);
            }, 'image/png');
        };

        image.onerror = (error) => {
            reject(new Error(`Could not load image from URL for canvas conversion. Error: ${error}`));
        };

        image.src = url;
    });
};

// Heuristic to determine category from filename for uploaded items.
const getCategoryFromName = (name: string): WardrobeItem['category'] => {
    const lowerName = name.toLowerCase();
    if (/\b(jacket|hoodie|coat|sweater)\b/.test(lowerName)) return 'Outerwear';
    if (/\b(pants|jeans|skirt|shorts)\b/.test(lowerName)) return 'Bottoms';
    if (/\b(cap|hat|shoes|scarf|bag)\b/.test(lowerName)) return 'Accessories';
    // Default to 'Tops' as it's the most common clothing type for try-on.
    return 'Tops';
}


const WardrobePanel: React.FC<WardrobePanelProps> = ({ onGarmentSelect, activeGarmentIds, isLoading, wardrobe, onStartEdit }) => {
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState('All');

    const categories = useMemo(() => {
        if (wardrobe.length === 0) return [];
        const uniqueCategories = new Set(wardrobe.map(item => item.category));
        return ['All', ...Array.from(uniqueCategories).sort()];
    }, [wardrobe]);

    const filteredWardrobe = useMemo(() => {
        if (activeFilter === 'All') {
            return wardrobe;
        }
        return wardrobe.filter(item => item.category === activeFilter);
    }, [wardrobe, activeFilter]);


    const handleGarmentClick = async (item: WardrobeItem) => {
        if (isLoading || activeGarmentIds.includes(item.id)) return;
        setError(null);
        try {
            // If the item was from an upload, its URL is a blob URL. We need to fetch it to create a file.
            // If it was a default item, it's a regular URL. This handles both.
            const file = await urlToFile(item.url, item.name);
            onGarmentSelect(file, item);
        } catch (err) {
            const detailedError = `Failed to load wardrobe item. This is often a CORS issue. Check the developer console for details.`;
            setError(detailedError);
            console.error(`[CORS Check] Failed to load and convert wardrobe item from URL: ${item.url}. The browser's console should have a specific CORS error message if that's the issue.`, err);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (!file.type.startsWith('image/')) {
                setError('Please select an image file.');
                return;
            }
            const customGarmentInfo: WardrobeItem = {
                id: `custom-${Date.now()}`,
                name: file.name,
                url: URL.createObjectURL(file),
                category: getCategoryFromName(file.name),
                isCustom: true,
            };
            onGarmentSelect(file, customGarmentInfo);
        }
    };

  return (
    <div className="pt-6 border-t border-google-gray-300">
        <h2 className="text-xl font-serif tracking-wide text-google-gray-900 mb-4">Wardrobe</h2>
        
        {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
            {categories.map((category) => (
                <button
                key={category}
                onClick={() => setActiveFilter(category)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-200 ${
                    activeFilter === category
                    ? 'bg-google-blue text-white shadow'
                    : 'bg-google-gray-200 text-google-gray-700 hover:bg-google-gray-300'
                }`}
                >
                {category}
                </button>
            ))}
            </div>
        )}

        <div className="grid grid-cols-3 gap-3">
            {filteredWardrobe.map((item) => {
            const isActive = activeGarmentIds.includes(item.id);
            return (
                <button
                key={item.id}
                onClick={() => handleGarmentClick(item)}
                disabled={isLoading || isActive}
                className="relative aspect-square border border-google-gray-200 rounded-xl overflow-hidden transition-all duration-200 focus:outline-none group disabled:opacity-60 disabled:cursor-not-allowed hover:ring-2 hover:ring-google-blue"
                aria-label={`Select ${item.name}`}
                >
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity p-2">
                    <p className="text-white text-xs font-bold text-center leading-tight">{item.name}</p>
                    {item.isCustom && !isActive && (
                      <button
                          onClick={(e) => {
                              e.stopPropagation();
                              onStartEdit(item);
                          }}
                          className="absolute top-1 right-1 p-1.5 bg-white/80 rounded-full text-google-gray-900 hover:bg-white transition-colors"
                          aria-label={`Edit ${item.name}`}
                      >
                          <EditIcon className="w-4 h-4" />
                      </button>
                    )}
                </div>
                {isActive && (
                    <div className="absolute inset-0 bg-google-blue/80 flex items-center justify-center">
                        <CheckCircleIcon className="w-8 h-8 text-white" />
                    </div>
                )}
                </button>
            );
            })}
            <label htmlFor="custom-garment-upload" className={`relative aspect-square border-2 border-dashed border-google-gray-300 rounded-xl flex flex-col items-center justify-center text-google-gray-700 transition-colors ${isLoading ? 'cursor-not-allowed bg-google-gray-100' : 'hover:border-google-blue hover:text-google-blue cursor-pointer'}`}>
                <UploadCloudIcon className="w-6 h-6 mb-1"/>
                <span className="text-xs text-center font-semibold">Upload</span>
                <input id="custom-garment-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/webp, image/avif, image/heic, image/heif" onChange={handleFileChange} disabled={isLoading}/>
            </label>
        </div>
        
        {filteredWardrobe.length === 0 && wardrobe.length > 0 && (
          <p className="text-center text-sm text-google-gray-700 mt-4">No items found in the '{activeFilter}' category.</p>
        )}
        
        {wardrobe.length === 0 && (
             <p className="text-center text-sm text-google-gray-700 mt-4">Your uploaded garments will appear here.</p>
        )}
        
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
    </div>
  );
};

export default WardrobePanel;