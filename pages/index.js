import React, { useState, useEffect,  } from 'react';
import { 
  ArrowDown, Monitor, ChevronDown, ChevronLeft, ChevronRight, ExternalLink,
  CheckCircle,ArrowRight ,X, Loader
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/router';
import { getEditData } from '@/lib/items_fn'
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import LoadingScreen from '@/components/loadingScreen'
import SocialSidebar from '@/components/socialSidebar'
import ReviewsSection from '@/components/reviewsSection'
import ContactSection from '@/components/contactSection'
import Effects from '@/components/ThemeManager.js';

// --- Components ---
const formatAndSort = (data) => {
  if (!data) return [];
  return Object.entries(data)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => (a.orderIndex ?? 9999) - (b.orderIndex ?? 9999));
};
const HeroSection = ({ isDarkMode }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState([
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=30&w=2070",
      title: "Experience the Digital Future",
      desc: "Modern web solutions tailored for your business success."
    }
  ]);
  useEffect(() => {
    const fetchReviews = async () => {
      const data = await getEditData('banner')
      setSlides(formatAndSort(data));
    };
    fetchReviews();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const scrollToServices = () => {
    document.getElementById('services').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Background Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="absolute inset-0 bg-black/60 z-10" /> {/* Overlay */}
          <img 
            src={slide.image} 
            alt={slide.title} 
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-20 text-center px-4 max-w-4xl mx-auto mt-16">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg animate-fade-in-up">
          {slides[currentSlide].title}
        </h1>
        <p className="text-xl md:text-2xl text-gray-200 mb-8 drop-shadow-md">
          {slides[currentSlide].desc}
        </p>
        
        <div className="flex gap-2 justify-center mt-4">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentSlide ? 'w-8 bg-blue-500' : 'w-2 bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Scroll Down Arrow */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20 animate-bounce cursor-pointer" onClick={scrollToServices}>
        <div className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-blue-500 hover:border-blue-500 transition-all text-white">
          <ArrowDown size={24} />
        </div>
      </div>
    </section>
  );
};

const ServicesSection = ({ isDarkMode }) => {
  const router = useRouter();
  // 1. Data ටික State එකට දාගන්නවා
  const [services, setServices] = useState([
    {
      id: 1,
      title: "GAMING (Design)",
      description: "State-of-the-art UI/UX and character design specifically for games. Take your gaming experience to the next level with immersive visuals.",
      image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=1000",
      
    },
    {
      id: 2,
      title: "Classic Design",
      description: "Clean, professional, and corporate designs for modern businesses. A perfect blend of simplicity and elegance to showcase your brand.",
      image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1000",
      icon: <Monitor size={24} />,
      iconColor: "bg-blue-600"
    }
  ]);
  useEffect(() => {
    const getServices = async () => {
        try {
          const res = await fetch(`/api/getcat?onlycat=1`);
          
          if (!res.ok) {
            throw new Error('Network response was not ok');
          }
          const data = await res.json();
          setServices(formatAndSort(data));
        } catch (error) {
          console.error("Error fetching creations:", error);
        }
    };
    getServices()
  }, []);

  return (
    <section id="services" className={`relative py-20 px-6 z-10 ${isDarkMode ? 'bg-transparent' : 'bg-transparent'}`}>
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Our <span className="text-blue-500">Premium</span> Services
          </h2>
          <div className="h-1 w-20 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className={`grid ${services.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}  gap-8 max-w-5xl mx-auto`}>
          {/* 2. Map function එකෙන් data loop කරනවා */}
          {services.map((service) => (
            <div 
              key={service.id} onClick={() => {router.push('/creations/'+service.id);}}
              className={`group rounded-2xl p-6 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl backdrop-blur-sm cursor-pointer ${
                isDarkMode ? 'bg-gray-800/60 hover:bg-gray-800/80' : 'bg-white/80 hover:bg-white'
              } shadow-lg border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}
            >
              <div className="relative h-48 mb-6 overflow-hidden rounded-xl">
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className={`absolute top-4 right-4 ${service.iconColor} text-white p-2 rounded-lg shadow-md`}>
                  {service.icon}
                </div>
              </div>

              <h3 className={`text-2xl font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {service.title}
              </h3>
              
              <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {service.description}
              </p>

              {/* 3. Button Animation එක මෙතනට දැම්මා */}
              <button className="flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium 
                transform transition-all duration-300 cursor-pointer
                hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 
                active:scale-95">
                More Info
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const WhyChooseUs = ({ isDarkMode }) => {
  const reasons = [
    { title: "Fast Delivery", desc: "We ensure your project is completed on time without compromising quality." },
    { title: "Friendly Support", desc: "We are always available to provide friendly assistance and resolve issues." },
    { title: "Affordable Pricing", desc: "High-quality design packages tailored specifically to fit your budget." },
    { title: "Reliable Design", desc: "Designs that speak for themselves, built with precision and care." }
  ];

  return (
    <section id="why-us" className={`py-20 relative overflow-hidden z-10 ${isDarkMode ? 'bg-gray-900/50' : 'bg-blue-50/80'}`}>
       {/* Background decoration */}
       <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
       <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-16 -mb-16"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <h2 className={`text-3xl md:text-4xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Why Choose <span className="text-blue-500">Chani Creations?</span>
            </h2>
            <p className={`mb-8 text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              At Chani Creations, we’re passionate about turning ideas into eye-catching visuals. 
              From custom logos to social media designs, we focus on creativity, quality, and client satisfaction. 
              Our work stands out because we take time to understand your brand and bring your vision to life with precision and care.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {reasons.map((reason, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle className="text-green-500 mt-1 flex-shrink-0" size={20} />
                  <div>
                    <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{reason.title}</h4>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{reason.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="md:w-1/2">
            <img 
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000" 
              alt="Team working" 
              className="rounded-2xl shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-500"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

//top set
const Portal = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(children, document.body);
};
const PortfolioSection = ({ isDarkMode }) => {
  const [projects, setProjects] = useState([]);
  
  // 1. Mobile View සඳහා State
  const [visibleCount, setVisibleCount] = useState(4);
  
  // 2. Lightbox States
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isImageLoading, setIsImageLoading] = useState(false); // ෆොටෝ ලෝඩ් වෙනවද බලන්න අලුත් state එකක්

  useEffect(() => {
    const fetchPortfolio = async () => {
        try {
            // getEditData function එක import කරගෙන තියෙනවා කියලා උපකල්පනය කරනවා
            const data = await getEditData('portfolio');
            setProjects(formatAndSort(data));
        } catch (error) {
            console.error("Error fetching portfolio:", error);
        }
    };
    fetchPortfolio();
  }, []);

  // --- Handlers ---

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 4); 
  };

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setIsImageLoading(true); // Open කරනකොටම loading දානවා
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    setIsImageLoading(false);
  };

  const nextProject = (e) => {
    e.stopPropagation();
    setIsImageLoading(true); // මාරු කරනකොට loading පෙන්නනවා
    setLightboxIndex((prev) => (prev + 1) % projects.length);
  };

  const prevProject = (e) => {
    e.stopPropagation();
    setIsImageLoading(true); // මාරු කරනකොට loading පෙන්නනවා
    setLightboxIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  // Image එක හරියටම Load උනාම මේක call වෙනවා
  const handleImageLoad = () => {
    setIsImageLoading(false);
  };

  return (
    <section id="portfolio" className={`py-20 px-6 z-10 relative ${isDarkMode ? 'bg-black/40' : 'bg-white/40'}`}>
      <div className="container mx-auto">
        <h2 className={`text-3xl md:text-4xl font-bold text-center mb-12 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          Our <span className="text-purple-500">Portfolio</span>
        </h2>

        {/* Grid Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {projects.slice(0, visibleCount).map((project, index) => (
            <div 
              key={project.id || index} 
              className="relative group overflow-hidden rounded-xl cursor-pointer aspect-video shadow-lg bg-gray-200"
              onClick={() => openLightbox(index)}
            >
              <img 
                src={project.src} 
                alt="Project" 
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white font-bold tracking-wider border border-white px-4 py-2 rounded-full flex items-center gap-2 transform scale-90 group-hover:scale-100 transition-transform">
                  View <ExternalLink size={16}/>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        {visibleCount < projects.length && (
          <div className="text-center mt-12">
            <button 
              onClick={handleLoadMore}
              className={`px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 flex items-center gap-2 mx-auto ${isDarkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'}`}
            >
              See More Projects <ChevronDown size={20} />
            </button>
          </div>
        )}
      </div>

      {/* --- Lightbox via Portal --- */}
      <Portal>
        {lightboxIndex !== null && (
          <div 
            className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button 
              className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all z-[100001] cursor-pointer"
              onClick={closeLightbox}
            >
              <X size={32} />
            </button>

            <div 
              className="relative w-full h-full max-w-6xl max-h-[90vh] flex flex-col items-center justify-center" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative flex items-center justify-center w-full h-full">
                
                {/* Prev Arrow */}
                <button 
                    onClick={prevProject}
                    className="absolute left-2 md:-left-16 p-3 text-white/70 hover:text-white bg-black/50 md:bg-transparent hover:bg-white/10 rounded-full transition-all z-10 cursor-pointer"
                >
                    <ChevronLeft size={40} />
                </button>

                {/* Loading State for Lightbox */}
                {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center z-0">
                        <Loader className="animate-spin text-white" size={48} />
                    </div>
                )}

                {/* Main Image */}
                <img 
                  src={projects[lightboxIndex].src} 
                  alt="Portfolio Full" 
                  onLoad={handleImageLoad} // Image එක load උනාම loading එක අයින් කරන්න
                  className={`
                    max-w-full max-h-full object-contain rounded-md shadow-2xl transition-opacity duration-300
                    ${isImageLoading ? 'opacity-0' : 'opacity-100 animate-scale-in'}
                  `}
                />

                {/* Next Arrow */}
                <button 
                    onClick={nextProject}
                    className="absolute right-2 md:-right-16 p-3 text-white/70 hover:text-white bg-black/50 md:bg-transparent hover:bg-white/10 rounded-full transition-all z-10 cursor-pointer"
                >
                    <ChevronRight size={40} />
                </button>
              </div>

              {/* Counter Indicator */}
              <div className="mt-4 text-white/50 text-sm font-mono">
                Project {lightboxIndex + 1} of {projects.length}
              </div>
            </div>
          </div>
        )}
      </Portal>

    </section>
  );
};

// --- Promo Popup Component (Updated) ---
const PromoPopup = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const router = useRouter();

  // 1. API Call Simulation
  useEffect(() => {
    const fetchData = async () => {
      const apiResponse = { 
        visible: true, 
        link: "https://i.ibb.co/xSJ2wFD6/Order-209.webp" 
      };

      setPopupData(apiResponse);

      if (apiResponse.visible) {
        setTimeout(() => setShowPopup(true), 500);
      }
    };

    fetchData();
  }, []);

  // 2. Image Preloading Logic
  useEffect(() => {
    if (popupData?.link) {
      const img = new Image();
      img.src = popupData.link;
      img.onload = () => {
        setIsImageLoaded(true);
      };
    }
  }, [popupData]);

  const handleClick = () => {
    setShowPopup(false);
    router.push('/creations/1');
  };

  const handleClose = (e) => {
    e.stopPropagation();
    setShowPopup(false);
  };

  if (!showPopup || !popupData) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-[100005] flex items-center justify-center px-4">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
          onClick={handleClose}
        />

        {/* Popup Container */}
        <div 
          className="relative w-full max-w-[450px] cursor-pointer transform transition-all duration-500 animate-fade-in-up hover:scale-105 group"
          onClick={handleClick}
        >
          {/* Close Button */}
          <button 
            onClick={handleClose}
            className="absolute -top-3 -right-3 z-30 bg-white text-red-600 p-2 rounded-full shadow-lg border border-gray-200 hover:bg-red-600 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>

          {/* --- Condition: Image Load වී ඇත්නම් --- */}
          {isImageLoaded ? (
            // 3. Image Loaded View with Seamless Button
            <div className="relative flex flex-col rounded-2xl overflow-hidden bg-[#240046]">
               
               {/* Main Image */}
               <img 
                 src={popupData.link} 
                 alt="Promo Offer" 
                 className="w-full h-auto animate-fade-in relative z-10"
               />

               {/* Button Section (Blended with Shadow) */}
               {/* z-20 මගින් මෙය image එකට උඩින් පෙන්වයි, shadow එක මගින් blend කරයි */}
               <div className="relative z-20 pb-6 pt-2 -mt-4 bg-[#240046] flex justify-center shadow-[0_-30px_50px_20px_#240046]">
                  
                  {/* Glowing Background behind button */}
                  <div className="absolute inset-0 bg-yellow-500/10 blur-xl"></div>
                  
                  {/* The Button (Continuous Animation) */}
                  <button className="
                      relative z-30
                      bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-600
                      text-black font-black uppercase tracking-widest text-xl py-3 px-10 rounded-full
                      shadow-[0_0_10px_rgba(250,204,21,0.5)] border-2 border-yellow-200
                      flex items-center gap-3
                      animate-[bounce_2s_infinite]
                  ">
                    <span className="drop-shadow-sm">SHOP NOW</span>
                    <ArrowRight size={24} strokeWidth={3} />
                  </button>
               </div>
            </div>
          ) : (
            // 4. Loading View (CSS Design)
            <div className="relative w-full bg-gradient-to-br from-[#4a0e8f] via-[#6d1b9e] to-[#240046] 
                            rounded-xl shadow-[0_0_50px_rgba(168,85,247,0.6)] p-1 overflow-hidden my-auto">
              {/* (Loading design code same as before...) */}
              <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-purple-500 rounded-full blur-[60px] opacity-60" />
              <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-blue-500 rounded-full blur-[60px] opacity-60" />

              <div className="relative z-10 flex flex-col items-center text-center p-8 border-[2px] border-white/10 rounded-[10px] bg-white/5 h-full min-h-[400px] justify-center">
                <div className="absolute top-4 right-4">
                    <span className="flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                    </span>
                </div>
                <div className="bg-white/10 px-4 py-1 rounded-full border border-white/20 mb-4">
                  <span className="text-white text-xs font-tracking-widest uppercase font-bold">Loading Offer...</span>
                </div>
                <h2 className="text-5xl font-extrabold text-white leading-tight drop-shadow-xl mb-1">WEB</h2>
                <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500 mb-2">RELEASE SALE</h2>
                <div className="my-4 transform -rotate-2">
                  <span className="text-6xl font-black text-yellow-400 drop-shadow-md">35%</span>
                  <span className="text-2xl font-bold text-white ml-2">OFF</span>
                </div>
                <div className="w-3/4 h-2 bg-white/10 rounded overflow-hidden mt-6">
                    <div className="h-full bg-yellow-400/50 animate-pulse w-full"></div>
                </div>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </Portal>
  );
};
const TopAlert = ({ isOpen, onClose, title, message, type = 'success' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-0 left-0 w-full z-[100] flex justify-center pt-6 px-4 pointer-events-none">
      {/* Alert Box Container */}
      <div className={`
        pointer-events-auto 
        bg-white dark:bg-gray-800 
        shadow-2xl rounded-xl border border-gray-100 dark:border-gray-700
        p-4 max-w-md w-full 
        transform transition-all duration-500 ease-out animate-slide-down
        flex flex-col gap-3
      `}>
        
        {/* Header Section */}
        <div className="flex items-start gap-3">
          {/* Icon based on type */}
          <div className={`mt-1 p-2 rounded-full ${type === 'error' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
            {type === 'error' ? <AlertCircle size={24} /> : <CheckCircle size={24} />}
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">
              {title || 'Notification'}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-lg mt-1 font-bold">
              {message}
            </p>
          </div>

          {/* Close (X) Icon */}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={20} />
          </button>
        </div>

        {/* OK Button Section */}
        <div className="flex justify-end mt-2">
          <button
            onClick={onClose}
            className={`
              px-6 py-2 rounded-lg font-semibold text-white transition-colors
              ${type === 'error' 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-green-500 hover:bg-green-600'
              }
            `}
          >
            OK
          </button>
        </div>

      </div>
    </div>
  );
};
const App = () => {
  // 1. වෙනස්කම: මුලින්ම ස්ථිර අගයක් (false) දෙනවා. window එක මෙතන check කරන්නේ නෑ.
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // 2. අලුතින් එකතු කළා: Page එක Mount වුනාද බලන්න state එකක්
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    // Loading ඉවර වුනාම පමණක් මෙය ක්‍රියාත්මක වේ
    if (!loading) {
      const hash = window.location.hash; // URL එකේ # කොටස ගන්නවා
      if (hash) {
        // පොඩි ප්‍රමාදයක් දෙනවා DOM එක හරියටම render වෙනකම්
        setTimeout(() => {
          const element = document.querySelector(hash);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    }
  }, [loading]);
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
      return;
  
    } else {
      setIsDarkMode(prefersDark.matches);
  
      const handleChange = (e) => {
        setIsDarkMode(e.matches);
      };
  
      // System එකේ වෙනස්වීම් වලට සවන් දෙන්න
      prefersDark.addEventListener('change', handleChange);
  
      // Clean up function
      return () => prefersDark.removeEventListener('change', handleChange);
    }
  }, []);

  const toggleTheme = () => {
    // වත්මන් තත්වයේ අනිත් පැත්ත ලබාගන්න
    setIsDarkMode(prevIsDarkMode => {
      const newIsDarkMode = !prevIsDarkMode;
      
      // 🔴 අලුත් Theme එක localStorage එකේ save කරන්න
      localStorage.setItem('theme', newIsDarkMode ? 'dark' : 'light');
      
      return newIsDarkMode;
    });
  };

  const handleLoadingComplete = () => {
    setLoading(false);
  };

  // 3. Hydration Error එක වලක්වන්න, mounted වෙනකම් පෙන්නන්නේ නැතුව ඉන්නවා (Optional)
  if (!mounted) {
    return null; 
  }

  return (
    <>
      {loading && <LoadingScreen isDarkMode={isDarkMode} onComplete={handleLoadingComplete} />}
      
      <div className={`min-h-screen font-sans transition-colors duration-300 relative ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <Effects sDarkMode={isDarkMode}/>
        {/* Background Animation Canvas 
        
        
        <Background isDarkMode={isDarkMode} />*/}
        
        {/* Social Sidebar */}
        <SocialSidebar />

        {/* Main Content */}
        <div className="relative z-10">
          <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} home={true}/>
          <HeroSection isDarkMode={isDarkMode} />
          <ServicesSection isDarkMode={isDarkMode} />
          <WhyChooseUs isDarkMode={isDarkMode} />
          <PortfolioSection isDarkMode={isDarkMode} onImageSelect={setSelectedImage}/>
          <ReviewsSection isDarkMode={isDarkMode} />
          <ContactSection isDarkMode={isDarkMode} />
          <Footer isDarkMode={isDarkMode} />
          <PromoPopup/>
        </div>

        {/* Global Lightbox */}
        {selectedImage && (
          <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl max-h-screen animate-fade-in-up">
              <button 
                className="absolute -top-12 right-0 text-white hover:text-red-500 transition-colors p-2 cursor-pointer"
                onClick={() => setSelectedImage(null)}
              >
                {/* Icon component එක import කරලා ඇති කියලා හිතනවා */}
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <img 
                src={selectedImage} 
                alt="Enlarged project" 
                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl border border-gray-700 object-contain"
                onClick={(e) => e.stopPropagation()} 
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default App;