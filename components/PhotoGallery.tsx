import React from 'react';
import { Dish } from '../types';
import { Loader2, AlertCircle, Edit2 } from 'lucide-react';

interface PhotoGalleryProps {
  dishes: Dish[];
  onSelectDish: (dish: Dish) => void;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ dishes, onSelectDish }) => {
  if (dishes.length === 0) return null;

  return (
    <div className="mt-12 w-full max-w-7xl mx-auto px-4 pb-12">
      <h3 className="text-2xl font-bold text-white mb-6">Generated Collection</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dishes.map((dish) => (
          <div 
            key={dish.id} 
            className="group relative bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 shadow-lg hover:border-neutral-700 transition-all"
          >
            {/* Image Aspect Ratio Container */}
            <div className="aspect-square w-full relative bg-neutral-950">
              {dish.status === 'completed' && dish.imageUrl ? (
                <>
                  <img 
                    src={dish.imageUrl} 
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => onSelectDish(dish)}
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-6 py-2 rounded-full font-medium flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit & Download
                    </button>
                  </div>
                </>
              ) : dish.status === 'error' ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 text-center">
                  <AlertCircle className="w-8 h-8 mb-2" />
                  <p className="text-sm">Generation Failed</p>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-3" />
                  <p className="text-sm font-medium animate-pulse">Developing Photo...</p>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-4">
              <h4 className="font-bold text-white text-lg truncate">{dish.name}</h4>
              <p className="text-neutral-400 text-sm line-clamp-2 mt-1 h-10">
                {dish.description}
              </p>
            </div>
            
            {/* Status Indicator */}
            <div className="absolute top-3 right-3">
              {dish.status === 'completed' && (
                <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-md font-medium border border-green-500/20 backdrop-blur-md">
                  Ready
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
