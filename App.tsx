import React, { useState } from 'react';
import { parseMenuText, generateDishImage } from './services/geminiService';
import { MenuForm } from './components/MenuForm';
import { PhotoGallery } from './components/PhotoGallery';
import { PhotoEditor } from './components/PhotoEditor';
import { ApiKeyGate } from './components/ApiKeyGate';
import { Dish, PhotoStyle, ImageResolution } from './types';
import { UtensilsCrossed } from 'lucide-react';

const App: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  const handleGenerate = async (menuText: string, style: PhotoStyle, resolution: ImageResolution) => {
    setIsParsing(true);
    setDishes([]); // Clear previous

    try {
      // 1. Parse the menu
      const parsedData = await parseMenuText(menuText);
      
      const newDishes: Dish[] = parsedData.dishes.map((d, index) => ({
        id: `dish-${Date.now()}-${index}`,
        name: d.name,
        description: d.description,
        status: 'idle'
      }));

      setDishes(newDishes);
      setIsParsing(false);

      // 2. Start generation for each dish (sequentially or batched to avoid rate limits, 
      // but parallel is okay for a demo if limits permit. Let's do parallel with a small stagger or just parallel)
      
      newDishes.forEach(async (dish) => {
        setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, status: 'generating' } : d));
        
        try {
          const imageUrl = await generateDishImage(dish.name, dish.description, style, resolution);
          setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, status: 'completed', imageUrl } : d));
        } catch (error) {
          console.error(`Error generating ${dish.name}`, error);
          setDishes(prev => prev.map(d => d.id === dish.id ? { ...d, status: 'error', error: 'Failed to generate' } : d));
        }
      });

    } catch (error) {
      console.error("Failed to parse menu", error);
      setIsParsing(false);
      // Ideally show a global error toast here
    }
  };

  const handleUpdateImage = (id: string, newImage: string) => {
    setDishes(prev => prev.map(d => d.id === id ? { ...d, imageUrl: newImage } : d));
  };

  return (
    <ApiKeyGate>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
        {/* Header */}
        <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
                <UtensilsCrossed className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">
                  Virtual Food Photographer
                </h1>
                <p className="text-xs text-neutral-500">Powered by Gemini 3 Pro</p>
              </div>
            </div>
            <div className="text-xs font-mono text-neutral-600 bg-neutral-900 px-3 py-1 rounded-full border border-neutral-800">
              v1.0.0
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center pt-12">
          
          <div className="text-center mb-10 max-w-2xl px-4">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Turn your menu into <span className="text-indigo-400">masterpieces.</span>
            </h2>
            <p className="text-lg text-neutral-400">
              Upload your text menu and let our AI create a professional photoshoot for every dish in seconds.
            </p>
          </div>

          <MenuForm onGenerate={handleGenerate} isLoading={isParsing} />

          <PhotoGallery 
            dishes={dishes} 
            onSelectDish={setEditingDish} 
          />
        </main>

        {/* Footer */}
        <footer className="border-t border-neutral-900 py-8 text-center text-neutral-600 text-sm mt-auto">
          <p>© 2024 Virtual Food Photographer. All rights reserved.</p>
        </footer>

        {/* Modal */}
        {editingDish && (
          <PhotoEditor 
            dish={editingDish} 
            onClose={() => setEditingDish(null)} 
            onUpdateImage={handleUpdateImage}
          />
        )}
      </div>
    </ApiKeyGate>
  );
};

export default App;
