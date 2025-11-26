
import React, { useState } from 'react';
import { MediaFile } from '../types';
import { VideoIcon, AudioIcon, ImageIcon, FileIcon, DownloadIcon } from './icons';

interface MediaListProps {
  mediaFiles: MediaFile[];
  selectedMediaId?: string | null;
  onSelectMedia: (media: MediaFile) => void;
}

const MediaIcon: React.FC<{ type: MediaFile['type'] }> = ({ type }) => {
  switch (type) {
    case 'video':
      return <VideoIcon className="w-5 h-5 text-pink-400" />;
    case 'audio':
      return <AudioIcon className="w-5 h-5 text-teal-400" />;
    case 'image':
      return <ImageIcon className="w-5 h-5 text-amber-400" />;
    default:
      return <FileIcon className="w-5 h-5 text-gray-400" />;
  }
};

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const MediaList: React.FC<MediaListProps> = ({ mediaFiles, selectedMediaId, onSelectMedia }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleDownloadMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDownload = (e: React.MouseEvent, media: MediaFile, version: 'original' | 'compressed') => {
    e.stopPropagation();
    
    const a = document.createElement('a');
    a.href = media.url;
    a.download = version === 'original' ? media.name : `compressed_${media.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Optional: Close menu after selection
    // setExpandedId(null); 
  };

  return (
    <div className="bg-gray-800 rounded-2xl p-5 border border-gray-700">
      <h2 className="text-lg font-semibold text-white mb-4">Media Library</h2>
      {mediaFiles.length > 0 ? (
        <ul className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {mediaFiles.map((media) => (
            <li key={media.id} className="mb-1">
               <div 
                 className={`rounded-lg transition-colors duration-200 flex flex-col ${
                   selectedMediaId === media.id
                     ? 'bg-indigo-600/30 text-white'
                     : 'bg-gray-900/50 hover:bg-gray-700/70 text-gray-300'
                 }`}
               >
                 {/* Main Row */}
                 <div className="flex items-center w-full">
                    <button
                      onClick={() => onSelectMedia(media)}
                      className="flex-1 text-left p-3 flex items-center space-x-3 focus:outline-none"
                    >
                      <div className="flex-shrink-0">
                        <MediaIcon type={media.type} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-medium truncate text-sm">{media.name}</p>
                        <p className="text-xs opacity-70">{formatSize(media.size)}</p>
                      </div>
                    </button>
                    
                    <button
                      onClick={(e) => toggleDownloadMenu(e, media.id)}
                      className={`p-3 hover:text-indigo-400 transition-colors ${expandedId === media.id ? 'text-indigo-400' : ''}`}
                      title="Download Options"
                    >
                      <DownloadIcon className="w-5 h-5" />
                    </button>
                 </div>

                 {/* Expanded Download Options */}
                 {expandedId === media.id && (
                    <div className="px-3 pb-3 pt-0 flex gap-2 animate-fadeIn">
                      <button 
                        onClick={(e) => handleDownload(e, media, 'original')}
                        className="flex-1 py-2 px-3 text-xs bg-gray-800 hover:bg-gray-700 rounded text-center border border-gray-600 hover:border-gray-500 transition-colors"
                      >
                        Original <span className="block opacity-60">{formatSize(media.size)}</span>
                      </button>
                      <button 
                        onClick={(e) => handleDownload(e, media, 'compressed')}
                        className="flex-1 py-2 px-3 text-xs bg-indigo-900/40 hover:bg-indigo-800/60 rounded text-center border border-indigo-500/30 hover:border-indigo-500/50 transition-colors"
                      >
                        Compressed <span className="block opacity-60">{formatSize(media.size * (media.compression / 100))}</span>
                      </button>
                    </div>
                 )}
               </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-center text-gray-500 py-4 text-sm">Your library is empty. Upload a file to get started.</p>
      )}
    </div>
  );
};

export default MediaList;
