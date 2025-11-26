
import React from 'react';
import { PlayIcon, UserIcon } from './icons';

interface HeaderProps {
  onOpenProfile?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenProfile }) => {
  return (
    <header className="bg-gray-800/30 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-700 shadow-sm">
      <div className="container mx-auto px-4 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
              <PlayIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight leading-none">Net Stream</h1>
              <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded uppercase tracking-wide">Lite Hub</span>
            </div>
          </div>

          <button 
            onClick={onOpenProfile}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white px-3 py-2 rounded-full border border-gray-600 transition-all duration-200 group"
          >
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
              <UserIcon className="w-5 h-5" />
            </div>
            <span className="hidden sm:inline text-sm font-medium pr-1">My Account</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
