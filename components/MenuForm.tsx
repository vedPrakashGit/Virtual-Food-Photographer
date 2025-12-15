import React, { useState } from 'react';
import { Camera, Type, Settings2 } from 'lucide-react';
import { PhotoStyle, ImageResolution } from '../types';

interface MenuFormProps {
  onGenerate: (text: string, style: PhotoStyle, resolution: ImageResolution) => void;
  isLoading: boolean;
}

export const MenuForm: React.FC<MenuFormProps> = ({ onGenerate, isLoading }) => {
  const [text, setText] = useState('');
  const [style, setStyle] = useState<PhotoStyle>(PhotoStyle.RUSTIC);
  const [resolution, setResolution] = useState<ImageResolution>(ImageResolution.ONE_K);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onGenerate(text, style, resolution);
    }
  };

  const presetMenus = [
    "Grilled Salmon with Asparagus: Fresh atlantic salmon fillet, grilled to perfection, served with lemon butter sauce and roasted asparagus.",
    "Truffle Mushroom Risotto: Creamy arborio rice slow-cooked with wild mushrooms, finished with parmesan and truffle oil.",
    "Classic Cheeseburger: Angus beef patty, cheddar cheese, lettuce, tomato, house sauce on a brioche bun."
  ];

  return (
    <div className="w-full max-w-4xl mx-auto bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden shadow-xl">
      <div className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <Camera className="w-6 h-6 text-indigo-400" />
          </div>
          <h2 className="text-xl font-semibold text-white">Studio Setup</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Style Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-400 block">Aesthetic</label>
              <div className="grid grid-cols-1 gap-2">
                {Object.values(PhotoStyle).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`flex items-center px-4 py-3 rounded-xl border text-left transition-all ${
                      style === s
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mr-3 ${style === s ? 'bg-indigo-400' : 'bg-neutral-600'}`} />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-400 block">Output Quality (Pro Model)</label>
              <div className="flex gap-2">
                {Object.values(ImageResolution).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResolution(res)}
                    className={`flex-1 py-3 px-4 rounded-xl border text-center font-medium transition-all ${
                      resolution === res
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
              <p className="text-xs text-neutral-500 mt-2">
                * Higher resolutions use Gemini 3 Pro Image Preview and may take longer.
              </p>
            </div>
          </div>

          {/* Menu Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-400 flex items-center justify-between">
              <span>Menu Text</span>
              <button 
                type="button" 
                onClick={() => setText(presetMenus.join('\n\n'))}
                className="text-indigo-400 hover:text-indigo-300 text-xs"
              >
                Use Example Menu
              </button>
            </label>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your menu here... e.g. 'Spaghetti Carbonara: Egg, cheese, pancetta, black pepper...'"
                className="w-full h-40 bg-neutral-950 border border-neutral-700 rounded-xl p-4 text-neutral-200 placeholder-neutral-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none font-mono text-sm"
              />
              <div className="absolute top-3 right-3">
                <Type className="w-5 h-5 text-neutral-600" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
              isLoading || !text.trim()
                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing Menu...
              </>
            ) : (
              <>
                <Settings2 className="w-5 h-5" />
                Generate Photography
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
