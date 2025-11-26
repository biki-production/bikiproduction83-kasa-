
import React, { useState, useEffect, useCallback } from 'react';
import { MediaFile, AnalyticsData, UserProfile, Contact } from './types';
import Header from './components/Header';
import MediaUploadForm from './components/MediaUploadForm';
import MediaList from './components/MediaList';
import MediaPlayer from './components/MediaPlayer';
import MediaAnalytics from './components/MediaAnalytics';
import VideoGrounding from './components/VideoGrounding';
import ProfileModal from './components/ProfileModal';
import { generateAnalytics } from './services/geminiService';

// Mock Initial Data
const INITIAL_USER: UserProfile = {
  id: 'u1',
  name: 'Alex Streamer',
  email: 'alex@netstream.app',
  bio: 'Filmmaker capturing the world, one frame at a time.',
  uploadsCount: 12,
  connectionsCount: 85,
};

const INITIAL_CONTACTS: Contact[] = [
  { id: 'c1', name: 'Sarah Editor', email: 'sarah@studio.com', status: 'online' },
  { id: 'c2', name: 'Mike Sound', email: 'mike@audio.net', status: 'busy', lastSeen: '2m ago' },
  { id: 'c3', name: 'Jane Producer', email: 'jane@film.org', status: 'offline', lastSeen: '2h ago' },
  { id: 'c4', name: 'David Cam', email: 'dave@lens.io', status: 'online' },
];

export default function App() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);
  const [analyticsCache, setAnalyticsCache] = useState<Record<string, AnalyticsData>>({});
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Profile & Contact State
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER);
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);

  const handleFileUpload = (file: MediaFile) => {
    setMediaFiles(prevFiles => [...prevFiles, file]);
    setUserProfile(prev => ({ ...prev, uploadsCount: prev.uploadsCount + 1 }));
    if (!selectedMedia) {
      setSelectedMedia(file);
    }
  };

  const handleSelectMedia = (media: MediaFile) => {
    setSelectedMedia(media);
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
    setUserProfile(updatedUser);
  };

  const handleAddContact = () => {
    const newContact: Contact = {
      id: `c${Date.now()}`,
      name: `New Contact ${contacts.length + 1}`,
      email: `user${contacts.length + 1}@example.com`,
      status: 'offline',
      lastSeen: 'Just now'
    };
    setContacts(prev => [newContact, ...prev]);
    setUserProfile(prev => ({ ...prev, connectionsCount: prev.connectionsCount + 1 }));
  };
  
  const fetchAnalytics = useCallback(async (force = false) => {
    if (!selectedMedia) {
        setAnalyticsData(null);
        setError(null);
        setIsAnalyzing(false);
        return;
    }

    // Check cache first, unless forcing a refetch
    if (!force && analyticsCache[selectedMedia.id]) {
      setAnalyticsData(analyticsCache[selectedMedia.id]);
      setError(null);
      setIsAnalyzing(false);
      return;
    }
    
    setIsAnalyzing(true);
    // Set data to null to ensure the loading spinner is shown,
    // rather than showing stale data from a previously selected item.
    setAnalyticsData(null);
    setError(null);
    
    try {
      const data = await generateAnalytics(selectedMedia);
      setAnalyticsData(data);
      setAnalyticsCache(prevCache => ({
        ...prevCache,
        [selectedMedia.id]: data,
      }));
    } catch (err) {
      console.error("Error generating analytics:", err);
      setError("Failed to generate AI analytics. Please check your API key and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [selectedMedia, analyticsCache]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="min-h-screen bg-gray-900 font-sans text-gray-100">
      <Header onOpenProfile={() => setIsProfileOpen(true)} />
      
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 xl:col-span-3 space-y-6">
            <MediaUploadForm onFileUpload={handleFileUpload} />
            <MediaList
              mediaFiles={mediaFiles}
              selectedMediaId={selectedMedia?.id}
              onSelectMedia={handleSelectMedia}
            />
          </aside>
          
          <section className="lg:col-span-8 xl:col-span-9">
            {selectedMedia ? (
              <div className="space-y-6">
                <MediaPlayer media={selectedMedia} />
                <MediaAnalytics 
                  analyticsData={analyticsData}
                  isLoading={isAnalyzing}
                  error={error}
                  onRetry={() => fetchAnalytics(true)}
                />
                <VideoGrounding />
              </div>
            ) : (
               <div className="space-y-6">
                <div className="flex items-center justify-center h-[60vh] bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-600">
                  <div className="text-center text-gray-400">
                    <p className="text-xl font-semibold">No media selected</p>
                    <p>Upload a file or select one from the list to begin.</p>
                  </div>
                </div>
                <VideoGrounding />
              </div>
            )}
          </section>
        </div>
      </main>

      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)}
        user={userProfile}
        onUpdateUser={handleUpdateUser}
        contacts={contacts}
        onAddContact={handleAddContact}
      />
    </div>
  );
}
