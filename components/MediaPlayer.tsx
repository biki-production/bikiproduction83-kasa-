
import React, { useState, useEffect } from 'react';
import { MediaFile } from '../types';
import { ShareIcon, GifIcon } from './icons';

interface MediaPlayerProps {
  media: MediaFile;
}

const MediaPlayer: React.FC<MediaPlayerProps> = ({ media }) => {
  const [userQuality, setUserQuality] = useState('auto');
  const [currentQuality, setCurrentQuality] = useState('720p');
  const [networkType, setNetworkType] = useState('4g');
  const [simulatedNetwork, setSimulatedNetwork] = useState<'real' | '4g' | '3g' | '2g'>('real');
  const [showToast, setShowToast] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isExportingGif, setIsExportingGif] = useState(false);

  // Monitor Network Conditions and Adapt Quality
  useEffect(() => {
    const updateAdaptiveState = () => {
      let effectiveType = '4g';
      let downlink = 10;
      
      const conn = (navigator as any).connection;

      // Determine Network Stats (Real or Simulated)
      if (simulatedNetwork === 'real') {
        if (conn) {
          effectiveType = conn.effectiveType || '4g';
          downlink = conn.downlink || 10;
        }
        // If real network is forced but navigator.connection is unavailable, 
        // we default to 4g/10mbps (standard behavior for unsupported browsers)
      } else {
        effectiveType = simulatedNetwork;
        // Simulate downlink speeds roughly based on type
        if (effectiveType === '2g') downlink = 0.4;
        else if (effectiveType === '3g') downlink = 1.5;
        else downlink = 10;
      }

      setNetworkType(effectiveType);

      // Determine Optimal Quality based on bandwidth
      // Logic: Preserve data on slow connections, maximize quality on fast ones
      let optimalQuality = '1080p';
      if (effectiveType.includes('2g') || downlink < 0.5) {
        optimalQuality = '240p';
      } else if (effectiveType === '3g' || downlink < 3) {
        optimalQuality = '480p';
      } else if (downlink < 8) {
        optimalQuality = '720p';
      }

      // Apply logic based on user preference
      let resolvedQuality = optimalQuality;
      if (userQuality !== 'auto') {
        resolvedQuality = userQuality;
      }

      if (resolvedQuality !== currentQuality) {
        setCurrentQuality(resolvedQuality);
        // Show toast only if auto-switching happened
        if (userQuality === 'auto') {
           setShowToast(true);
        }
      }
    };

    updateAdaptiveState();

    const conn = (navigator as any).connection;
    if (conn && simulatedNetwork === 'real') {
      conn.addEventListener('change', updateAdaptiveState);
    }
    
    // Timer to hide toast
    let toastTimer: ReturnType<typeof setTimeout> | undefined;
    if (showToast) {
        toastTimer = setTimeout(() => setShowToast(false), 4000);
    }

    return () => {
      if (conn && simulatedNetwork === 'real') {
        conn.removeEventListener('change', updateAdaptiveState);
      }
      clearTimeout(toastTimer);
    };
  }, [userQuality, simulatedNetwork, currentQuality, showToast]);

  // Visual simulation of compression artifacts for lower qualities
  // Since we use a single source file, we simulate the experience visually.
  const getQualityFilter = () => {
    switch (currentQuality) {
      case '240p': return 'blur(1.5px) contrast(1.1) brightness(0.95)';
      case '480p': return 'blur(0.4px)';
      default: return 'none';
    }
  };

  const getNetworkColor = () => {
    if (networkType.includes('2g')) return 'bg-red-500';
    if (networkType === '3g') return 'bg-yellow-500';
    return 'bg-green-500';
  };
  
  const handleShare = async () => {
    if (isSharing) return;
    setIsSharing(true);
    
    try {
        // Fetch the blob from the object URL
        const response = await fetch(media.url);
        const blob = await response.blob();
        const file = new File([blob], media.name, { type: media.mimeType });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: media.name,
                text: `Check out this media: ${media.name}`,
            });
        } else {
            alert("Sharing is not supported on this device or browser configuration.");
        }
    } catch (error) {
        if ((error as Error).name !== 'AbortError') {
             console.error('Error sharing media:', error);
        }
    } finally {
        setIsSharing(false);
    }
  };

  const handleExportGif = async () => {
    if (media.type !== 'video' && media.type !== 'image') return;
    
    setIsExportingGif(true);
    
    // Simulate conversion delay
    setTimeout(() => {
        const a = document.createElement('a');
        a.href = media.url;
        a.download = `${media.name.split('.')[0]}.gif`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsExportingGif(false);
    }, 2500);
  };

  const renderMedia = () => {
    switch (media.type) {
      case 'video':
        return (
          <div className="relative w-full h-full bg-black group">
            <video 
                key={media.id} 
                controls 
                className="w-full h-full object-contain transition-all duration-700 ease-in-out" 
                autoPlay
                style={{ filter: getQualityFilter() }}
            >
              <source src={media.url} type={media.mimeType} />
              Your browser does not support the video tag.
            </video>

            {/* Adaptive Streaming Toast */}
            <div 
                className={`absolute top-4 left-4 bg-gray-900/90 backdrop-blur-md border border-gray-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-xl transform transition-all duration-500 ${showToast ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0 pointer-events-none'}`}
            >
                <div className="relative flex h-3 w-3 flex-shrink-0">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${getNetworkColor()}`}></span>
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${getNetworkColor()}`}></span>
                </div>
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Adaptive Stream</span>
                    <span className="text-[10px] text-gray-300">Network {networkType.toUpperCase()} • Switching to {currentQuality}</span>
                </div>
            </div>
            
            {/* Low Bandwidth Indicator (Persistent if bad connection) */}
            {currentQuality === '240p' && !showToast && (
                 <div className="absolute top-4 left-4 bg-red-900/80 backdrop-blur border border-red-500/30 px-2 py-1 rounded text-[10px] text-red-200 font-bold uppercase tracking-wide">
                    Low Data Mode
                 </div>
            )}
          </div>
        );
      case 'audio':
        return (
          <div className="flex flex-col items-center justify-center h-full bg-black p-4">
             <div className="text-center mb-8">
                <p className="text-3xl font-bold text-white">Now Playing</p>
                <p className="text-lg text-gray-400 truncate max-w-md">{media.name}</p>
            </div>
            <audio key={media.id} controls className="w-full max-w-lg" autoPlay>
              <source src={media.url} type={media.mimeType} />
              Your browser does not support the audio element.
            </audio>
          </div>
        );
      case 'image':
        return (
          <div className="w-full h-full flex items-center justify-center bg-black">
            <img key={media.id} src={media.url} alt={media.name} className="max-w-full max-h-full object-contain" />
          </div>
        );
      default:
        return <p className="text-center text-gray-400">Unsupported file type.</p>;
    }
  };

  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 shadow-lg">
      <div className="aspect-w-16 aspect-h-9 bg-black relative">{renderMedia()}</div>
      
      <div className="p-4 bg-gray-800/90 border-t border-gray-700 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="overflow-hidden min-w-0">
          <h3 className="text-lg font-bold text-white truncate" title={media.name}>{media.name}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-400">
             <span className="bg-gray-700 px-2 py-0.5 rounded text-xs uppercase">{media.type}</span>
             <span>•</span>
             <span>{currentQuality}</span>
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center gap-4 flex-wrap justify-end">
           {/* GIF Export Button */}
           {(media.type === 'video' || media.type === 'image') && (
               <button
                 onClick={handleExportGif}
                 disabled={isExportingGif}
                 className="flex items-center gap-2 px-3 py-2 bg-pink-700 hover:bg-pink-600 rounded-lg text-white text-xs font-medium transition-colors border border-pink-600 disabled:opacity-50"
                 title="Export as GIF"
               >
                 <GifIcon className="w-4 h-4" />
                 {isExportingGif ? 'Exporting...' : 'GIF'}
               </button>
           )}

           {/* Share Button */}
           <button
             onClick={handleShare}
             disabled={isSharing}
             className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white text-xs font-medium transition-colors border border-gray-600 disabled:opacity-50"
             title="Share Media"
           >
             <ShareIcon className="w-4 h-4" />
             {isSharing ? 'Sharing...' : 'Share'}
           </button>

           {/* Network Simulation Control */}
           <div className="flex items-center">
            <label htmlFor="network-sim" className="text-xs font-medium text-gray-400 mr-2 uppercase tracking-wide">
              Network Sim
            </label>
            <select
              id="network-sim"
              value={simulatedNetwork}
              onChange={(e) => setSimulatedNetwork(e.target.value as any)}
              className="bg-gray-900 border border-gray-600 text-white text-xs rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none cursor-pointer hover:border-gray-500 transition-colors"
            >
              <option value="real">Force Real Network</option>
              <option value="4g">Force 4G</option>
              <option value="3g">Force 3G</option>
              <option value="2g">Force 2G (Slow)</option>
            </select>
          </div>

          {/* Quality Control */}
          <div className="flex items-center">
            <label htmlFor="quality" className="text-xs font-medium text-gray-400 mr-2 uppercase tracking-wide">
              Quality
            </label>
            <select
              id="quality"
              name="quality"
              value={userQuality}
              onChange={(e) => setUserQuality(e.target.value)}
              className="bg-gray-900 border border-gray-600 text-white text-xs rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none cursor-pointer hover:border-gray-500 transition-colors"
            >
              <option value="auto">Auto ({currentQuality})</option>
              <option value="1080p">1080p (HD)</option>
              <option value="720p">720p (HD)</option>
              <option value="480p">480p (SD)</option>
              <option value="240p">240p (Low)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaPlayer;
