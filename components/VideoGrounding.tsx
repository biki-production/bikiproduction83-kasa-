import React, { useState, useEffect, useRef } from 'react';
import { generateVideoFromImage } from '../services/geminiService';
import Spinner from './Spinner';
import { MagicWandIcon, UploadIcon, RefreshIcon } from './icons';

const fileToB64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = (reader.result as string).split(',')[1];
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
  });
};

const progressMessages = [
  "Warming up the digital director...",
  "Casting pixels for their roles...",
  "Rendering the first few frames...",
  "Choreographing the motion...",
  "This can take a few minutes, sit tight!",
  "Adding a little AI magic...",
  "Finalizing the cinematic masterpiece...",
];

const VideoGrounding: React.FC = () => {
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [isCheckingApiKey, setIsCheckingApiKey] = useState(true);
  
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [progressMessage, setProgressMessage] = useState(progressMessages[0]);
  const progressIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      setIsCheckingApiKey(true);
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setApiKeySelected(hasKey);
      setIsCheckingApiKey(false);
    };
    checkKey();
  }, []);

  useEffect(() => {
    if (isGenerating) {
      let i = 0;
      progressIntervalRef.current = window.setInterval(() => {
        i = (i + 1) % progressMessages.length;
        setProgressMessage(progressMessages[i]);
      }, 3000);
    } else {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    }
    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isGenerating]);

  const handleSelectKey = async () => {
    await window.aistudio.openSelectKey();
    // Assume success to avoid race conditions and re-enable UI immediately
    setApiKeySelected(true);
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const b64 = await fileToB64(file);
      setImageBase64(b64);
    }
  };
  
  const handleGenerate = async () => {
    if (!prompt || !imageBase64 || !selectedImage) {
      setError("Please select an image and enter a prompt.");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setProgressMessage(progressMessages[0]);

    try {
      const url = await generateVideoFromImage(prompt, imageBase64, selectedImage.type);
      setGeneratedVideoUrl(url);
    } catch (err: any) {
      console.error(err);
      let errorMessage = "An unexpected error occurred during video generation.";
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      // Specific check for API key not found error
      if (errorMessage.includes("Requested entity was not found")) {
        errorMessage = "Your API Key is invalid or expired. Please select a new one.";
        setApiKeySelected(false); // Reset to force re-selection
      }
      setError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImageBase64(null);
    setPrompt('');
    setGeneratedVideoUrl(null);
    setError(null);
    setIsGenerating(false);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };
  
  const renderContent = () => {
    if (isCheckingApiKey) {
      return <div className="flex justify-center items-center h-48"><Spinner /></div>;
    }
    
    if (!apiKeySelected) {
      return (
        <div className="text-center p-6 bg-gray-800/70 rounded-xl border border-yellow-500/30">
          <h4 className="font-semibold text-yellow-300 mb-2">API Key Required</h4>
          <p className="text-sm text-gray-400 mb-4">
            Video generation requires a user-provided API key. Please select a key to proceed.
            For more information, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline text-indigo-400 hover:text-indigo-300">billing documentation</a>.
          </p>
          <button onClick={handleSelectKey} className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors">
            Select API Key
          </button>
        </div>
      );
    }
    
    if (isGenerating) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
          <Spinner />
          <p className="mt-4 text-gray-400 font-medium">{progressMessage}</p>
        </div>
      );
    }
    
    if (error) {
       return (
        <div className="flex flex-col items-center justify-center h-64 text-center bg-red-900/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
          <button 
            onClick={apiKeySelected ? handleGenerate : handleSelectKey}
            className="mt-4 flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500"
          >
            <RefreshIcon className="w-4 h-4" />
            {apiKeySelected ? 'Retry' : 'Select API Key'}
          </button>
        </div>
      );
    }
    
    if (generatedVideoUrl) {
      return (
        <div className="space-y-4">
          <video src={generatedVideoUrl} controls autoPlay loop className="w-full rounded-lg" />
          <button onClick={handleReset} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-500 transition-colors">
            Generate New Video
          </button>
        </div>
      );
    }
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3">
           <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-video bg-gray-900/50 rounded-lg border-2 border-dashed border-gray-600 hover:border-indigo-500 transition-colors flex flex-col items-center justify-center text-gray-400"
           >
            {selectedImage ? (
              <img src={URL.createObjectURL(selectedImage)} alt="Selected preview" className="w-full h-full object-cover rounded-lg" />
            ) : (
              <>
                <UploadIcon className="w-8 h-8 mb-2" />
                <span className="font-semibold">Choose Image</span>
                <span className="text-xs">Click to upload starting frame</span>
              </>
            )}
           </button>
           <input
             type="file"
             ref={fileInputRef}
             onChange={handleFileChange}
             className="hidden"
             accept="image/*"
           />
        </div>
        <div className="flex flex-col space-y-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the video to generate, e.g., 'a cinematic shot of a car driving through a neon-lit city at night'"
            className="w-full h-full bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder-gray-500 resize-none"
            rows={5}
          />
          <button
            onClick={handleGenerate}
            disabled={!prompt || !selectedImage}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:cursor-not-allowed transition-colors"
          >
            <MagicWandIcon className="w-5 h-5" />
            Generate Video
          </button>
        </div>
      </div>
    );
  };
  
  return (
    <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
      <div className="mb-5">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <MagicWandIcon className="w-6 h-6 text-indigo-400" />
          AI Content Generation
        </h3>
        <p className="text-sm text-gray-400 mt-1 pl-9">Create short video clips from a text prompt and an initial image.</p>
      </div>
      {renderContent()}
    </div>
  );
};

export default VideoGrounding;