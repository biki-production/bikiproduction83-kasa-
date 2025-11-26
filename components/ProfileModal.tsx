
import React, { useState } from 'react';
import { UserProfile, Contact } from '../types';
import { XMarkIcon, UserIcon, UsersIcon, PencilIcon, PlusIcon } from './icons';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
  contacts: Contact[];
  onAddContact: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ 
  isOpen, 
  onClose, 
  user, 
  onUpdateUser, 
  contacts, 
  onAddContact 
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'contacts'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(user);
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateUser(editForm);
    setIsEditing(false);
  };

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-gray-800 rounded-2xl border border-gray-700 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-900/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
               {activeTab === 'profile' ? <UserIcon className="w-5 h-5" /> : <UsersIcon className="w-5 h-5" />}
            </div>
            {activeTab === 'profile' ? 'My Profile' : 'Contacts'}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'profile' 
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10' 
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
            }`}
          >
            Profile Details
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'contacts' 
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10' 
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
            }`}
          >
            My Contacts
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'profile' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg border-4 border-gray-800">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <button className="absolute bottom-0 right-0 bg-gray-700 hover:bg-gray-600 p-1.5 rounded-full border-2 border-gray-800 transition-colors shadow-sm">
                    <PencilIcon className="w-4 h-4 text-white" />
                  </button>
                </div>
                
                <div className="flex-1 text-center sm:text-left space-y-2">
                   {isEditing ? (
                     <div className="space-y-3">
                       <input 
                         type="text" 
                         value={editForm.name}
                         onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                         className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                         placeholder="Display Name"
                       />
                       <input 
                         type="text" 
                         value={editForm.bio}
                         onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                         className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                         placeholder="Short Bio"
                       />
                       <div className="flex gap-2 justify-center sm:justify-start pt-2">
                          <button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors">Save</button>
                          <button onClick={() => { setIsEditing(false); setEditForm(user); }} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-1.5 rounded text-sm font-medium transition-colors">Cancel</button>
                       </div>
                     </div>
                   ) : (
                     <>
                        <h3 className="text-2xl font-bold text-white">{user.name}</h3>
                        <p className="text-gray-400 text-sm">{user.email}</p>
                        <p className="text-gray-300 italic">"{user.bio}"</p>
                        <button 
                          onClick={() => setIsEditing(true)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 mx-auto sm:mx-0 mt-2"
                        >
                          <PencilIcon className="w-3 h-3" /> Edit Profile
                        </button>
                     </>
                   )}
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700">
                <div className="bg-gray-900/50 p-4 rounded-xl text-center border border-gray-700/50">
                  <p className="text-3xl font-bold text-indigo-400">{user.uploadsCount}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Uploads</p>
                </div>
                <div className="bg-gray-900/50 p-4 rounded-xl text-center border border-gray-700/50">
                  <p className="text-3xl font-bold text-purple-400">{user.connectionsCount}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Contacts</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Search contacts..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <button 
                  onClick={onAddContact}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {filteredContacts.length > 0 ? (
                  filteredContacts.map(contact => (
                    <div key={contact.id} className="bg-gray-900/50 hover:bg-gray-700/50 p-3 rounded-lg flex items-center justify-between transition-colors border border-gray-700/30">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                           <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 font-bold border border-gray-600">
                             {contact.avatarUrl ? <img src={contact.avatarUrl} alt={contact.name} className="w-full h-full rounded-full" /> : contact.name.charAt(0)}
                           </div>
                           <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-900 ${
                             contact.status === 'online' ? 'bg-green-500' : 
                             contact.status === 'busy' ? 'bg-red-500' : 'bg-gray-500'
                           }`}></div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-white text-sm">{contact.name}</p>
                            <span className={`text-[10px] capitalize px-1.5 py-0.5 rounded border ${
                                contact.status === 'online' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                                contact.status === 'busy' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                'bg-gray-700/50 text-gray-400 border-gray-600'
                            }`}>
                                {contact.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">{contact.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-center">
                         {contact.lastSeen && <span className="text-[10px] text-gray-500">{contact.lastSeen}</span>}
                      </div>
                    </div>
                  ))
                ) : (
                   <p className="text-center text-gray-500 py-8">No contacts found.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
