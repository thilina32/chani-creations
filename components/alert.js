import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; // 1. Portal එක import කරගන්න
import { X, BellRing } from 'lucide-react';

const Alert = ({ text, isDarkMode, thisState }) => {
  const [isLeaving, setIsLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 2. Client-side එකේ විතරක් Portal එක වැඩ කරන්න හදමු (Next.js SSR දෝෂ මගහරින්න)
  useEffect(() => {
    setMounted(true);
    
    // Auto dismiss timer (Optional)
    const timer = setTimeout(() => {
       handleClose(); 
    }, 7000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
        thisState(null); // Parent state එක null කරනවා
    }, 500); // Animation එකට වෙලාව දෙනවා
  };

  if (!mounted) return null;

  // 3. createPortal භාවිතා කර කෙලින්ම document.body එකට යවනවා
  return createPortal(
    <div 
      className={`
        fixed z-[99999] 
        /* Mobile Styles: යටින්, වමෙන් සහ දකුණෙන් ඉඩ තියලා පෙන්වන්න */
        bottom-4 left-4 right-4 
        
        /* Desktop Styles: දකුණු පැත්තට සීමා කරන්න */
        md:bottom-10 md:right-6 md:left-auto md:w-auto md:max-w-sm

        flex items-start gap-4 p-5 rounded-2xl shadow-2xl border
        backdrop-blur-xl transition-all duration-500 ease-out transform
        
        /* Animation Logic */
        ${isLeaving 
            ? 'translate-y-10 opacity-0' // යද්දි පහලට යන්න (Mobile වලට ලස්සනයි)
            : 'translate-y-0 opacity-100'
        }
        
        ${isDarkMode 
          ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50 text-white' 
          : 'bg-white/90 border-white/50 shadow-blue-500/20 text-gray-900'
        }
      `}
      role="alert"
    >
      {/* Decorative Glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-50 pointer-events-none"></div>

      {/* Side Color Line */}
      <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-gradient-to-b from-blue-500 to-purple-600"></div>

      {/* Icon Area */}
      <div className={`
        relative p-2.5 rounded-full shrink-0
        ${isDarkMode ? 'bg-gray-800 text-blue-400' : 'bg-blue-50 text-blue-600'}
      `}>
        <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-blue-500"></div>
        <BellRing size={20} />
      </div>

      {/* Content Area */}
      <div className="flex-1 pt-1 z-10">
        <h4 className={`font-bold text-sm mb-1 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          Notification
        </h4>
        <p className={`text-xs font-medium leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {text}
        </p>
      </div>

      {/* Close Button */}
      <button 
        onClick={handleClose}
        className={`
          relative p-1.5 rounded-full transition-all duration-200 shrink-0 z-10
          hover:scale-110 active:scale-95
          ${isDarkMode 
            ? 'text-gray-500 hover:text-white hover:bg-gray-700' 
            : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'
          }
        `}
      >
        <X size={18} />
      </button>
    </div>,
    document.body // Body එකට Render කරන තැන
  );
};

export default Alert;