import React, { useState, useRef, useEffect } from 'react';
import { MediaFile, UploadTask } from '../types';
import { UploadIcon, PauseIcon, PlayIcon, XMarkIcon } from './icons';

interface MediaUploadFormProps {
  onFileUpload: (file: MediaFile) => void;
}

const MediaUploadForm: React.FC<MediaUploadFormProps> = ({ onFileUpload }) => {
  const [compression, setCompression] = useState(75);
  const [queue, setQueue] = useState<UploadTask[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const processingRef = useRef<Set<string>>(new Set());

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newTasks: UploadTask[] = (Array.from(files) as File[]).map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        progress: 0,
        status: 'uploading',
        compression,
      }));
      setQueue(prev => [...prev, ...newTasks]);
    }
    // Reset input to allow selecting the same file again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const togglePause = (id: string) => {
    setQueue(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, status: t.status === 'uploading' ? 'paused' : 'uploading' };
      }
      return t;
    }));
  };

  const cancelUpload = (id: string) => {
    setQueue(prev => prev.filter(t => t.id !== id));
    processingRef.current.delete(id);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Progress Simulation Tick
  useEffect(() => {
    const interval = setInterval(() => {
      setQueue(prev => prev.map(task => {
        if (task.status === 'uploading') {
          // Simulate variable upload speed
          const increment = Math.random() * 3 + 1; 
          const next = Math.min(task.progress + increment, 100);
          if (next >= 100) {
            return { ...task, progress: 100, status: 'processing' };
          }
          return { ...task, progress: next };
        }
        return task;
      }));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // Completion Processing Handler
  useEffect(() => {
    queue.forEach(task => {
      // If task reached 100% (processing) and we haven't started processing it yet
      if (task.status === 'processing' && !processingRef.current.has(task.id)) {
        processingRef.current.add(task.id);
        
        processTask(task).then(() => {
           // Mark as fully completed
           setQueue(prev => prev.map(t => t.id === task.id ? { ...t, status: 'completed' } : t));
           
           // Remove from queue after a short delay for visual confirmation
           setTimeout(() => {
             setQueue(prev => prev.filter(t => t.id !== task.id));
             processingRef.current.delete(task.id);
           }, 2500);
        });
      }
    });
  }, [queue]);

  const processTask = (task: UploadTask): Promise<void> => {
    return new Promise((resolve) => {
      const { file } = task;
      const url = URL.createObjectURL(file);
      let type: MediaFile['type'] = 'unknown';
      if (file.type.startsWith('video/')) {
        type = 'video';
      } else if (file.type.startsWith('audio/')) {
        type = 'audio';
      } else if (file.type.startsWith('image/')) {
        type = 'image';
      }

      const mediaFile: Omit<MediaFile, 'duration'> & { duration?: number } = {
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        type,
        mimeType: file.type,
        url,
        size: file.size,
        compression: task.compression,
      };

      if (type === 'video' || type === 'audio') {
        const mediaElement = document.createElement(type) as HTMLVideoElement | HTMLAudioElement;
        mediaElement.src = url;
        mediaElement.onloadedmetadata = () => {
          mediaFile.duration = mediaElement.duration;
          onFileUpload(mediaFile as MediaFile);
          resolve();
        };
        mediaElement.onerror = () => {
          console.error("Error loading media metadata.");
          onFileUpload(mediaFile as MediaFile);
          resolve();
        };
      } else {
        onFileUpload(mediaFile as MediaFile);
        resolve();
      }
    });
  };

  return (
    <div className="bg-gray-800 rounded-2xl p-5 border border-gray-700 shadow-lg">
      <h2 className="text-lg font-semibold text-white mb-4">Upload Media</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="compression" className="block text-sm font-medium text-gray-300 mb-2">
            Simulated Compression: <span className="font-bold text-indigo-400">{compression}%</span>
          </label>
          <input
            id="compression"
            type="range"
            min="10"
            max="100"
            value={compression}
            onChange={(e) => setCompression(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <p className="text-xs text-gray-500 mt-1">Higher values simulate better quality but larger file size.</p>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          multiple
          accept="video/*,audio/*,image/*"
        />
        <button
          onClick={handleButtonClick}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-200"
        >
           <UploadIcon className="w-5 h-5" /> Choose Files
        </button>

        {/* Upload Queue */}
        {queue.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-700">
             <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Upload Queue</h3>
             <ul className="space-y-2 max-h-60 overflow-y-auto">
               {queue.map((task) => (
                 <li key={task.id} className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-200 truncate max-w-[150px]" title={task.file.name}>
                            {task.file.name}
                        </span>
                        <div className="flex items-center gap-2">
                            {task.status !== 'completed' && task.status !== 'processing' && (
                                <button 
                                    onClick={() => togglePause(task.id)} 
                                    className="text-gray-400 hover:text-white transition-colors p-1"
                                    title={task.status === 'uploading' ? 'Pause' : 'Resume'}
                                >
                                    {task.status === 'uploading' ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
                                </button>
                            )}
                            <button 
                                onClick={() => cancelUpload(task.id)} 
                                className="text-gray-400 hover:text-red-400 transition-colors p-1"
                                title="Cancel"
                            >
                                <XMarkIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    
                    <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden relative">
                        <div 
                            className={`h-full transition-all duration-300 ease-out ${
                                task.status === 'completed' ? 'bg-green-500' : 
                                task.status === 'paused' ? 'bg-yellow-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${task.progress}%` }}
                        ></div>
                    </div>
                    
                    <div className="flex justify-between text-[10px] text-gray-400 uppercase">
                        <span>
                            {task.status === 'completed' ? 'Done' : 
                             task.status === 'processing' ? 'Finalizing...' : 
                             task.status}
                        </span>
                        <span>{Math.round(task.progress)}%</span>
                    </div>
                 </li>
               ))}
             </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaUploadForm;