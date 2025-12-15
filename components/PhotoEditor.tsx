import React, { useState } from 'react';
import { X, Wand2, Download, RefreshCw } from 'lucide-react';
import { Dish } from '../types';
import { editDishImage } from '../services/geminiService';

interface PhotoEditorProps {
  dish: Dish;
  onClose: () => void;
  onUpdateImage: (id: string, newImage: string) => void;
}

export const PhotoEditor: React.FC<PhotoEditorProps> = ({ dish, onClose, onUpdateImage }) => {
  const [prompt, setPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentImage, setCurrentImage] = useState(dish.imageUrl);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !currentImage) return;

    setIsEditing(true);
    setError(null);

    try {
      const newImage = await editDishImage(currentImage, prompt);
      setCurrentImage(newImage);
      onUpdateImage(dish.id, newImage);
      setPrompt(''); // Clear prompt on success
    } catch (err) {
      setError("Failed to edit image. Please try again.");
      console.error(err);
    } finally {
      setIsEditing(false);
    }
  };

  const handleDownload = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `${dish.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-neutral-900 w-full max-w-5xl h-[85vh] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-neutral-800">
        
        {/* Image Preview Area */}
        <div className="flex-1 bg-neutral-950 relative flex items-center justify-center p-8">
          {currentImage ? (
            <img 
              src={currentImage} 
              alt={dish.name} 
              className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
            />
          ) : (
            <div className="text-neutral-500">No image available</div>
          )}
          
          {isEditing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white font-medium">Applying magic...</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-96 bg-neutral-900 p-6 flex flex-col border-l border-neutral-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Edit Photo</h3>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-6">
            <h4 className="text-lg font-medium text-white mb-1">{dish.name}</h4>
            <p className="text-sm text-neutral-400 line-clamp-3">{dish.description}</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            <form onSubmit={handleEdit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-400">AI Editor (Gemini Flash Image)</label>
                <p className="text-xs text-neutral-500">
                  Describe what you want to change. E.g., "Add steam rising from the dish", "Make the lighting warmer", "Add a vintage filter".
                </p>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your edits..."
                  className="w-full h-32 bg-neutral-800 border border-neutral-700 rounded-xl p-3 text-neutral-200 placeholder-neutral-500 focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isEditing || !prompt.trim()}
                className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                  isEditing || !prompt.trim()
                    ? 'bg-neutral-800 text-neutral-500'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isEditing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                Apply Edit
              </button>
            </form>
          </div>

          <div className="mt-6 pt-6 border-t border-neutral-800">
            <button
              onClick={handleDownload}
              className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
