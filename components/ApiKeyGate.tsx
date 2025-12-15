import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';

interface ApiKeyGateProps {
  children: React.ReactNode;
}

// Extend window definition to include aistudio helper
declare global {
  interface AIStudio {
    hasSelectedApiKey(): Promise<boolean>;
    openSelectKey(): Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

export const ApiKeyGate: React.FC<ApiKeyGateProps> = ({ children }) => {
  const [hasKey, setHasKey] = useState(false);
  const [checking, setChecking] = useState(true);

  const checkKey = async () => {
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Fallback for dev environments where window.aistudio might not exist
        // In a real integration, this ensures we don't block if the helper is missing,
        // though the API calls might fail later if env var isn't set.
        console.warn("window.aistudio not found, assuming key present in environment for dev.");
        setHasKey(true);
      }
    } catch (e) {
      console.error("Error checking API key", e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success after interaction
      setHasKey(true);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white">
        <div className="animate-pulse">Checking access...</div>
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 text-center">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-indigo-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Access Required</h1>
          <p className="text-neutral-400 mb-8">
            This application uses high-end AI models (Gemini 3 Pro) for image generation. 
            Please select a valid API key with billing enabled to proceed.
          </p>
          
          <button
            onClick={handleSelectKey}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Select API Key
          </button>
          
          <p className="mt-6 text-xs text-neutral-500">
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 underline">
              Learn more about billing & quotas
            </a>
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};