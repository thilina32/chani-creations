import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; // 1. Portal import කරා
import { 
    X, Monitor, ShoppingBag, MessageCircle, 
    ArrowRight, Check, Loader, Eye, ChevronLeft, ChevronRight 
} from 'lucide-react';
import { useRouter } from 'next/router';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import SocialSidebar from '@/components/socialSidebar'
import Background from '@/components/background'
import ReviewsSection from '@/components/reviewsSection'
import ContactSection from '@/components/contactSection'
import SEOHeader from '@/components/SEOHeader'

// --- Helper Component: Portal ---
// මේකෙන් තමයි Popups ටික Main Content එකෙන් එලියට අරන් Body එකට දාන්නේ
const Portal = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(children, document.body);
};

// --- Creations Section ---

const CreationsSection = ({ isDarkMode }) => {
    const router = useRouter();
    const { id } = router.query;
    const [activeTab, setActiveTab] = useState('0');
    const [tabs, setTabs] = useState([]);
    const [items, setItems] = useState({}); 

    // Order Modal States
    const [selectedItemForOrder, setSelectedItemForOrder] = useState(null);
    const [orderStep, setOrderStep] = useState(0); 
    const [orderDetails, setOrderDetails] = useState({ contact: '', notes: '' });
    const [orderId, setOrderId] = useState(null);
    const [contactError, setContactError] = useState(''); 

    // Lightbox (Image Viewer) States
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageSet, setCurrentImageSet] = useState([]); 
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
      const getServices = async () => {
          try {
            const res = await fetch(`/api/getcat`);
            if (!res.ok) throw new Error('Network response was not ok');
            const data = await res.json(); 
            
            const formattedTabs = data.map(cat => ({
              id: cat.id,
              title: cat.title
            }));
            setTabs(formattedTabs)
            const formattedItems = {};
            data.forEach(cat => {
              formattedItems[cat.id] = cat.items || []; 
            });
            setItems(formattedItems);
          } catch (error) {
            console.error("Error fetching creations:", error);
          }
      };
      getServices()
    }, []);

    useEffect(() => {
        if (id && items[id]) {
            setActiveTab(id);
            const element = document.getElementById('creations-section');
            if (element) element.scrollIntoView({ behavior: 'smooth' });
        } else {
          if(tabs[0]?.id){
            setActiveTab(tabs[0].id);
          }
        }
    }, [id, items]);

    // --- Handlers ---

    const handleOrderClick = (e, item) => {
      e.stopPropagation(); 
      setSelectedItemForOrder(item);
      setOrderStep(0);
      setOrderDetails({ contact: '', notes: '' });
    };

    const handleCloseOrderModal = () => {
        setSelectedItemForOrder(null);
    };

    const handleImageClick = (item) => {
        const images = item.image ? item.image.split(',').map(url => url.trim()) : [];
        if (images.length > 0) {
            setCurrentImageSet(images);
            setCurrentImageIndex(0);
            setLightboxOpen(true);
        }
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
        setCurrentImageSet([]);
    };

    const nextImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % currentImageSet.length);
    };

    const prevImage = (e) => {
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev - 1 + currentImageSet.length) % currentImageSet.length);
    };

    const handleSubmitOrder = async (e) => {
      e.preventDefault();
      setContactError(''); // මුලින්ම පරණ Error අයින් කරනවා

      // --- VALIDATION LOGIC ---
      const contactInput = orderDetails.contact.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      // Phone: 071... (10 digits) OR 947... (11 digits) OR +94...
      const phoneRegex = /^(0\d{9}|94\d{9}|\+94\d{9})$/;

      if (!emailRegex.test(contactInput) && !phoneRegex.test(contactInput)) {
          // Alert එක වෙනුවට State එක update කරනවා
          setContactError("Please enter a valid Email or Phone Number (e.g., 071..., 94...).");
          return; 
      }
      // ------------------------

      setOrderStep(2); 

      try {
        const selectedOder = selectedItemForOrder?.title; 
        const categoryObj = tabs.find(tab => tab.id == activeTab);
        const selectedCat = categoryObj ? categoryObj.title : 'Unknown Category';

        const res = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            selectedOder, 
            selectedCat, 
            data: orderDetails 
          }),
        });

        if (!res.ok) throw new Error('Order failed');
        const result = await res.json();

        setOrderId(result.orderId);
        setOrderStep(3); 

      } catch (error) {
        console.error("Error placing order:", error);
        setOrderStep(0); 
        alert("Failed to place order. Please try again.");
      }
    };

    return (
      <section id="creations" className={`py-6 px-6 relative z-20 pt-34`}>
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Explore Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">Creations</span>
            </h2>
            
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2 rounded-full text-sm md:text-base font-semibold transition-all duration-300 transform hover:scale-105 cursor-pointer ${
                    activeTab == tab.id
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                      : (isDarkMode ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm')
                  }`}
                >
                  {tab.title}
                </button>
              ))}
            </div>
          </div>
  
          <div className="flex flex-wrap justify-center gap-8 max-w-6xl mx-auto">
            {items[activeTab]?.map((item) => {
                const itemImages = item.image ? item.image.split(',') : [];
                const firstImage = itemImages.length > 0 ? itemImages[0].trim() : '';

                return (
                    <div 
                        key={item.id}
                        className={`
                        w-full sm:w-[45%] lg:w-[30%] 
                        rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl 
                        ${isDarkMode ? 'bg-gray-800/50 border border-gray-700' : 'bg-white border border-gray-100 shadow-lg'}
                        `}
                    >
                        <div 
                            className="relative h-64 overflow-hidden cursor-pointer group"
                            onClick={() => handleImageClick(item)}
                        >
                            <img 
                                src={firstImage} 
                                alt={item.title} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 text-white flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                    <Eye size={20} />
                                    <span className="font-semibold">View</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className={`text-xl font-bold line-clamp-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{item.title}</h3>
                                <span className="text-blue-500 font-bold bg-blue-500/10 px-3 py-1 rounded-full text-sm whitespace-nowrap">{item.price}</span>
                            </div>
                            <p className={`text-sm mb-6 line-clamp-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.description}</p>
                            
                            <button 
                                onClick={(e) => handleOrderClick(e, item)}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold relative overflow-hidden group/btn cursor-pointer shadow-lg shadow-blue-500/20"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                Order Now <ShoppingBag size={18} />
                                </span>
                                <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-300"></div>
                            </button>
                        </div>
                    </div>
                );
            })}
          </div>
        </div>
  
        {/* --- 2. MODALS VIA PORTAL --- 
            දැන් මේ කොටස Main Content එකට යටින් නෙමෙයි, කෙලින්ම 
            Body එකට තමයි Render වෙන්නේ. ඒ නිසා Z-index ප්‍රශ්න එන්නේ නෑ.
        */}
        <Portal>
            {/* Order Modal */}
            {selectedItemForOrder && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
                <div className={`relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl ${isDarkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
                
                <button 
                    onClick={handleCloseOrderModal}
                    className={`absolute top-4 right-4 p-2 rounded-full transition-colors z-10 cursor-pointer ${isDarkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                >
                    <X size={24} />
                </button>
    
                <div className="p-8">
                    <div className="mb-8 text-center">
                    <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {orderStep === 3 ? 'Order Successful!' : `Order: ${selectedItemForOrder.title}`}
                    </h3>
                    {orderStep < 3 && <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>How would you like to proceed?</p>}
                    </div>
    
                    {/* Step 0: Choice */}
                    {orderStep === 0 && (
                    <div className="grid grid-cols-1 gap-4">
                        <button 
                        onClick={() => setOrderStep(1)}
                        className="p-4 rounded-xl border-2 border-blue-500/30 hover:border-blue-500 bg-blue-500/5 hover:bg-blue-500/10 transition-all flex items-center gap-4 group"
                        >
                        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Monitor size={24} />
                        </div>
                        <div className="text-left">
                            <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Order via Website</h4>
                            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Fill a quick form & get Order ID</p>
                        </div>
                        <ArrowRight className={`ml-auto ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                        </button>
    
                        <a 
                        href={`https://wa.me/+94771853633?text=Hi, I want to order ${selectedItemForOrder.title}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-4 rounded-xl border-2 border-green-500/30 hover:border-green-500 bg-green-500/5 hover:bg-green-500/10 transition-all flex items-center gap-4 group"
                        >
                        <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <MessageCircle size={24} />
                        </div>
                        <div className="text-left">
                            <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Chat on WhatsApp</h4>
                            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Talk directly to us</p>
                        </div>
                        <ArrowRight className={`ml-auto ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                        </a>
                    </div>
                    )}
    
                    {/* Step 1: Form */}
                    {orderStep === 1 && (
                    <form onSubmit={handleSubmitOrder} className="space-y-4">
                        <div>
                        <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Contact Info</label>
                        {contactError && (
                          <span className="text-red-500 text-xs font-semibold animate-pulse">
                              {contactError}
                          </span>
                      )}
                        <input 
                            required
                            type="text" 
                            placeholder="WhatsApp Number or Email"
                            value={orderDetails.contact}
                            onChange={(e) => {setOrderDetails({...orderDetails, contact: e.target.value}); if(contactError) setContactError('');}}
                            className={`w-full p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${contactError? 'ring-1 ring-red-500':''} ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}
                        />
                        </div>
                        <div>
                        <label className={`block text-xs font-bold uppercase mb-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Requirements</label>
                        <textarea 
                            required
                            rows="3"
                            placeholder="Any specific colors, styles, or ideas?"
                            value={orderDetails.notes}
                            onChange={(e) => setOrderDetails({...orderDetails, notes: e.target.value})}
                            className={`w-full p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-900'}`}
                        ></textarea>
                        </div>
                        <div className="pt-2 flex gap-3">
                        <button 
                            type="button"
                            onClick={() => setOrderStep(0)}
                            className={`px-4 py-3 rounded-xl font-medium ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}
                        >
                            Back
                        </button>
                        <button 
                            type="submit"
                            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                        >
                            Confirm Order
                        </button>
                        </div>
                    </form>
                    )}
    
                    {/* Step 2: Loading */}
                    {orderStep === 2 && (
                    <div className="flex flex-col items-center py-8">
                        <Loader className="animate-spin text-blue-500 mb-4" size={48} />
                        <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Processing your request...</p>
                    </div>
                    )}
    
                    {/* Step 3: Success */}
                    {orderStep === 3 && (
                    <div className="text-center py-4">
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-green-500/30">
                        <Check size={32} />
                        </div>
                        <p className={`mb-6 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        We have received your order details. Our team will contact you shortly via <b>{orderDetails.contact}</b>.
                        </p>
                        <div className={`p-4 rounded-xl mb-8 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                        <span className="block text-xs text-gray-500 uppercase font-bold mb-1">Order ID</span>
                        <span className="text-2xl font-mono font-bold tracking-wider text-blue-500 break-all">{orderId}</span>
                        </div>
                        <button 
                        onClick={handleCloseOrderModal}
                        className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold hover:bg-gray-700 transition-colors"
                        >
                        Close
                        </button>
                    </div>
                    )}
                </div>
                </div>
            </div>
            )}

            {/* Lightbox (Image Viewer) */}
            {lightboxOpen && (
                <div 
                    className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in"
                    onClick={closeLightbox}
                >
                    <button 
                        className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all z-[100001] cursor-pointer"
                        onClick={closeLightbox}
                    >
                        <X size={32} />
                    </button>

                    <div 
                        className="relative w-full h-full max-w-7xl max-h-[90vh] flex flex-col items-center justify-center" 
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative flex items-center justify-center w-full h-full">
                            
                            {currentImageSet.length > 1 && (
                                <button 
                                    onClick={prevImage}
                                    className="absolute left-2 md:-left-12 p-3 text-white/70 hover:text-white bg-black/50 hover:bg-white/10 rounded-full transition-all z-10 cursor-pointer"
                                >
                                    <ChevronLeft size={32} />
                                </button>
                            )}

                            <img 
                                src={currentImageSet[currentImageIndex]} 
                                alt={`View ${currentImageIndex + 1}`} 
                                className="max-w-full max-h-full object-contain rounded-md shadow-2xl animate-scale-in"
                            />

                            {currentImageSet.length > 1 && (
                                <button 
                                    onClick={nextImage}
                                    className="absolute right-2 md:-right-12 p-3 text-white/70 hover:text-white bg-black/50 hover:bg-white/10 rounded-full transition-all z-10 cursor-pointer"
                                >
                                    <ChevronRight size={32} />
                                </button>
                            )}
                        </div>

                        {currentImageSet.length > 1 && (
                            <div className="flex gap-2 mt-6">
                                {currentImageSet.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setCurrentImageIndex(idx)}
                                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                            currentImageIndex === idx 
                                                ? 'w-8 bg-blue-500' 
                                                : 'w-4 bg-gray-600 hover:bg-gray-400'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Portal>
      </section>
    );
};

const App = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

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
      prefersDark.addEventListener('change', handleChange);
      return () => prefersDark.removeEventListener('change', handleChange);
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prevIsDarkMode => {
      const newIsDarkMode = !prevIsDarkMode;
      localStorage.setItem('theme', newIsDarkMode ? 'dark' : 'light');
      return newIsDarkMode;
    });
  };

  if (!mounted) {
    return null; 
  }

  return (
    <>
      <SEOHeader title="Creations"/>
      <div className={`min-h-screen font-sans transition-colors duration-300 relative ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        
        {/* Background Animation Canvas */}
        <Background isDarkMode={isDarkMode} />
        
        {/* Social Sidebar */}
        <SocialSidebar />

        {/* Main Content */}
        <div className="relative z-10">
          <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme}  />
          <CreationsSection isDarkMode={isDarkMode} />
          <ReviewsSection isDarkMode={isDarkMode} />
          <ContactSection isDarkMode={isDarkMode} />
          <Footer isDarkMode={isDarkMode} />
        </div>
      </div>
    </>
  );
};

export default App;