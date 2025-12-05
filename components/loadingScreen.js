import React, { useState, useEffect } from 'react';
import Image from 'next/image'
import SEOHeader from '@/components/SEOHeader'

const LoadingScreen = ({ onComplete , isDarkMode }) => {
    const [isFading, setIsFading] = useState(false);
    useEffect(() => {
      // 3 seconds loading time
      const timer = setTimeout(() => {
        setIsFading(true); // Start fade out
        setTimeout(onComplete, 500); // Remove component after fade transition
      }, 3000);
      return () => clearTimeout(timer);
    }, [onComplete]);
    return (
      <>
              <SEOHeader title="Loading..."/>
      
      <div className={`fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center transition-opacity duration-700 ease-in-out ${isFading ? 'opacity-0' : 'opacity-100'}`}>
        {/* Custom Styles for Animation */}
        <style>{`
          @keyframes loading-slide {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
          }
          .animate-loading-slide {
            animation: loading-slide 1.5s infinite linear;
          }
        `}</style>
        {/* Glowing Background Orb */}
        <div className="absolute w-64 h-64 bg-blue-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          {/* Animated Icon */}
          <div className="w-24 h-24 mb-8 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center animate-bounce shadow-[0_0_60px_rgba(59,130,246,0.8)]">
            <Image src={`/img/logo_w.png`} alt="logo" width={72} height={72}/>
          </div>
          {/* Text Animation */}
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-wider mb-4 animate-fade-in-up">
            CHANI
          </h1>
       
          <div className="flex items-center gap-3">
            <div className="h-[2px] w-8 md:w-16 bg-blue-500 rounded-full"></div>
            <span className="text-lg md:text-2xl font-bold tracking-[0.4em] text-blue-500 uppercase animate-pulse">
              CREATIONS
            </span>
            <div className="h-[2px] w-8 md:w-16 bg-blue-500 rounded-full"></div>
          </div>
        </div>
        {/* Loading Bar */}
        <div className="absolute bottom-20 w-48 md:w-64 h-1 bg-gray-900 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-transparent via-blue-500 to-transparent w-1/2 animate-loading-slide"></div>
        </div>
      </div>
      </>
    );
};
export default LoadingScreen;
