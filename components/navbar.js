import React, { useState, useEffect, useRef } from 'react';
import { 
  Moon, Sun, Menu, X
} from 'lucide-react';
import Image from 'next/image' // Note: Ensure you are in an environment that supports next/image or fallback to <img>
import { useRouter } from 'next/router';
const incrementVisitCount = async () => {
  try {
    const res = await fetch('/api/visits', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) throw new Error('Failed to update visits');

    const data = await res.json();
    console.log("Visit counted:", data.count);
    return data.count; // අලුත් count එක return කරයි
  } catch (error) {
    console.error("Error incrementing visit:", error);
    return null;
  }
};
const Navbar = ({ isDarkMode, toggleTheme, home }) => {
    const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const initialized = useRef(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  useEffect(() => {
    if (!initialized.current) {
      incrementVisitCount();
      initialized.current = true; // දැන් මෙය true නිසා ආයේ run වෙන්නේ නෑ
    }
  }, []);

  const scrollToSection = (id) => {
    if(home){
        const element = document.getElementById(id);
        if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setIsMobileMenuOpen(false);
        }  
    }else{
        router.push('/#'+id);
    }
  };

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Services', id: 'services' },
    { name: 'Why Us', id: 'why-us' },
    { name: 'Portfolio', id: 'portfolio' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <nav
  className={`fixed z-50 transition-all duration-500 ease-in-out border-b backdrop-blur-lg shadow-lg
    ${isScrolled
      ? "top-0 left-1/2 -translate-x-1/2 w-[90%] md:w-[80%] rounded-b-3xl" // Scroll කළ විට: උඩටම සවි වී, සම්පූර්ණ දිග ගනී
      : "top-4 left-1/2 -translate-x-1/2 w-[90%] md:w-[80%] rounded-full" // Scroll නැති විට: මදක් පහලට වී, මැදට වී, රවුම් වේ
    }
    ${isDarkMode
      ? "bg-black/60 border-white/10" // Dark Mode Styles
      : "bg-white/60 border-black/5"  // Light Mode Styles
    }`}
>
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        
        {/* Logo Section - Hover කළාම පොඩි scale එකක් වෙයි */}
        <div 
          className="flex items-center gap-2 md:gap-3 cursor-pointer group transition-transform duration-300 hover:scale-105" 
          onClick={() => scrollToSection('home')}
        >
          <Image src={`/img/logo_${isDarkMode?"w":"d"}.png`} alt="logo" width={42} height={42} className="object-contain" />
          
          <div className="flex flex-col leading-none">
            <span className={`text-2xl font-bold tracking-wide transition-colors ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              CHANI
            </span>
            <span className="text-[0.7rem] font-bold tracking-[0.2em] text-blue-500 uppercase  group-hover:text-purple-500 transition-colors">
              CREATIONS
            </span>
          </div>
        </div>

        {/* Desktop Menu - Underline Animation එකක් එක්ක */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => scrollToSection(link.id)}
              className={`relative font-medium text-sm tracking-wide transition-colors group py-2 hover:cursor-pointer ${
                isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-black'
              }`}
            >
              {link.name}
              {/* Animated Underline */}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300 group-hover:w-full"></span>
            </button>
          ))}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-all duration-300 transform hover:rotate-12 hover:cursor-pointer ${
              isDarkMode 
                ? 'bg-white/10 text-yellow-400 hover:bg-white/20 border border-white/10' 
                : 'bg-black/5 text-gray-700 hover:bg-black/10 border border-black/5'
            }`}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-colors ${
              isDarkMode ? 'bg-gray-800 text-yellow-400' : 'bg-gray-100 text-gray-800'
            }`}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-90' : 'rotate-0'} ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            {isMobileMenuOpen ? <X size={30} /> : <Menu size={30} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu - Smooth Opening */}
      <div 
        className={`md:hidden absolute w-full transition-all duration-300 ease-in-out overflow-hidden ${
          isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }  border-b rounded-lg top-25 ${
          isDarkMode 
            ? 'bg-black border-white/10 text-white' 
            : 'bg-white border-black/5 text-gray-900'
        }`}
      >
        <div className="flex flex-col p-6 space-y-2">
          {navLinks.map((link) => (
            <button
            key={link.name}
            onClick={() => scrollToSection(link.id)}
            className={`
              w-full flex items-center text-left text-lg font-medium px-4 py-3 rounded-xl transition-all duration-300 group
              ${isDarkMode
                ? 'text-gray-400'
                : 'text-gray-600'
              }
            `}
          >
              {link.name}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};
export default Navbar;