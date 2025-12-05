import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Star, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, 
  Plus, X, User, MessageSquare, Send, Loader2 
} from 'lucide-react';
import { getEditData } from '@/lib/items_fn';
import Alert from '@/components/alert';
// --- Portal Component for Modal ---
const Portal = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(children, document.body);
};

const ReviewsSection = ({ isDarkMode }) => {
  const [walert, setwAlert] = useState(null);
    const [reviews, setReviews] = useState([
      { name: "", role: "", text: "", stars: 0 },
      { name: "", role: "", text: "", stars: 0 },
      { name: "", role: "", text: "", stars: 0 },
    ]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);
    
    // Modal & Form States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newReview, setNewReview] = useState({
        name: '',
        role: '',
        text: '',
        stars: 5
    });

    useEffect(() => {
        const fetchReviews = async () => {
          const data = await getEditData('review')
          setReviews(data);
        };
        fetchReviews();

        const handleResize = () => setIsMobile(window.innerWidth < 768);
        handleResize(); 
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const nextReview = () => {
        setCurrentIndex((prev) => (prev + 1) % reviews.length);
    };

    const prevReview = () => {
        setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
              const res = await fetch(`/api/setRw`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReview),
              });
              if (!res.ok) throw new Error('Failed to add item');
              setReviews([newReview, ...reviews]);
              setIsModalOpen(false);
              setNewReview({ name: '', role: '', text: '', stars: 5 }); 
              setwAlert("Review added successfully!");
              
            } catch (error) {
              console.error("Error adding review", error);
            } finally {
              setIsSubmitting(false);
          }
    };

    const getVisibleReviews = () => {
        const items = [];
        for (let i = 0; i < 3; i++) {
            items.push(reviews[(currentIndex + i) % reviews.length]);
        }
        return items;
    };

    if (!reviews.length) return null;

    return (
      <>
      <section className={`py-10 px-6 md:px-16 z-10 relative ${isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50/50'}`}>
        <div className="container mx-auto relative">
          
          {/* Header */}
          <div className="flex flex-col items-center text-center md:text-left md:flex-row md:justify-between md:items-center mb-16 md:mb-12 gap-6">
            <div>
                <h2 className={`text-3xl md:text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Client <span className="text-yellow-500">Reviews</span>
                </h2>
                <p className={`mt-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    See what our happy customers say
                </p>
            </div>
            
            <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-lg hover:shadow-blue-500/20 hover:scale-105 transition-all active:scale-95"
            >
                <Plus size={20} /> Write a Review
            </button>
          </div>

          {/* --- Carousel Area --- */}
          <div className="relative pl-2 pr-2 md:px-0">
            
            {/* 🔴 Controls (Navigation) වෙනස් කළ කොටස 
                Mobile: height එක වැඩි කරලා (-top-8), flex-col සහ justify-between භාවිතා කර 
                උඩම සහ යටම කෙලවරට බොත්තම් යවන ලදී.
            */}
            <div className={`
                absolute z-20 flex w-full pointer-events-none
                ${isMobile 
                    ? 'flex-col items-center justify-between h-[calc(100%+5rem)] -top-10 left-0 right-0' 
                    : 'flex-row justify-between top-1/2 -translate-y-1/2 -left-8 -right-4'
                }
            `}>
                 <button 
                    onClick={prevReview}
                    className={`
                        pointer-events-auto p-3 rounded-full backdrop-blur-md shadow-xl transition-all border border-white/10
                        ${isDarkMode ? 'bg-gray-800/80 text-white hover:bg-gray-700' : 'bg-white/80 text-gray-800 hover:bg-gray-100'}
                        ${isMobile ? 'order-1 animate-bounce-slow' : ''}
                    `}
                 >
                    {isMobile ? <ChevronUp size={24} /> : <ChevronLeft size={24} />}
                 </button>

                 <button 
                    onClick={nextReview}
                    className={`
                        pointer-events-auto p-3 rounded-full backdrop-blur-md shadow-xl transition-all border border-white/10
                        ${isDarkMode ? 'bg-gray-800/80 text-white hover:bg-gray-700' : 'bg-white/80 text-gray-800 hover:bg-gray-100'}
                        ${isMobile ? 'order-2 animate-bounce-slow' : ''}
                    `}
                 >
                    {isMobile ? <ChevronDown size={24} /> : <ChevronRight size={24} />}
                 </button>
            </div>

            {/* Cards Display Loop */}
            <div className={`
                grid gap-6 md:gap-8 transition-all duration-500 ease-in-out
                ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}
            `}>
                {getVisibleReviews().map((review, idx) => (
                    // --- Original Design ---
                    <div 
                        key={`${currentIndex}-${idx}`} 
                        className={`p-6 rounded-2xl relative backdrop-blur-sm ${isDarkMode ? 'bg-gray-800/60' : 'bg-white/80'} shadow-xl flex flex-col h-full justify-between animate-fade-in`}
                    >
                        <div>
                            <div className="text-yellow-400 flex mb-4">
                                {[...Array(5)].map((_, i) => (
                                    <Star 
                                        key={i} 
                                        size={18} 
                                        fill={i < review.stars ? "currentColor" : "none"} 
                                        className={i < review.stars ? "" : "text-gray-300"} 
                                    />
                                ))}
                            </div>
                            <p className={`mb-6 italic ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>"{review.text}"</p>
                        </div>
                        
                        <div className="flex items-center gap-3 mt-auto">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                                {review.name ? review.name[0].toUpperCase() : 'U'}
                            </div>
                            <div>
                                <h4 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{review.name}</h4>
                                <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{review.role}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        </div>

        {/* --- Add Review Modal --- */}
        <Portal>
            {isModalOpen && (
                <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
                    <div className={`
                        relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-scale-in
                        ${isDarkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}
                    `}>
                        <div className="p-6 border-b border-gray-200/10 flex justify-between items-center bg-gradient-to-r from-blue-600/10 to-purple-600/10">
                            <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Share Your Experience</h3>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitReview} className="p-8 space-y-5">
                            <div className="flex flex-col items-center gap-2 mb-2">
                                <label className={`text-sm font-bold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rate Us</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setNewReview({...newReview, stars: star})}
                                            className="transition-transform hover:scale-125 focus:outline-none"
                                        >
                                            <Star 
                                                size={32} 
                                                fill={star <= newReview.stars ? "#EAB308" : "none"} 
                                                className={star <= newReview.stars ? "text-yellow-500" : "text-gray-300"} 
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="relative">
                                    <User className="absolute top-3.5 left-4 text-gray-400" size={18} />
                                    <input 
                                        required
                                        type="text" 
                                        placeholder="Your Name"
                                        value={newReview.name}
                                        onChange={(e) => setNewReview({...newReview, name: e.target.value})}
                                        className={`w-full pl-12 pr-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${isDarkMode ? 'bg-gray-800 text-white placeholder-gray-500' : 'bg-gray-100 text-gray-900'}`}
                                    />
                                </div>
                                
                                <input 
                                    type="text" 
                                    placeholder="Your Role (Optional)"
                                    value={newReview.role}
                                    onChange={(e) => setNewReview({...newReview, role: e.target.value})}
                                    className={`w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 ${isDarkMode ? 'bg-gray-800 text-white placeholder-gray-500' : 'bg-gray-100 text-gray-900'}`}
                                />

                                <div className="relative">
                                    <MessageSquare className="absolute top-3.5 left-4 text-gray-400" size={18} />
                                    <textarea 
                                        required
                                        rows="3"
                                        placeholder="Write your review here..."
                                        value={newReview.text}
                                        onChange={(e) => setNewReview({...newReview, text: e.target.value})}
                                        className={`w-full pl-12 pr-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-none ${isDarkMode ? 'bg-gray-800 text-white placeholder-gray-500' : 'bg-gray-100 text-gray-900'}`}
                                    ></textarea>
                                </div>
                            </div>

                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className={`
                                    w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg transition-all
                                    ${isSubmitting ? 'bg-gray-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02]'}
                                `}
                            >
                                {isSubmitting ? <><Loader2 className="animate-spin" size={20} /> Publishing...</> : <><Send size={20} /> Submit Review</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </Portal>
      </section>
      {walert && (<Alert text={walert} thisState={setwAlert} isDarkMode={isDarkMode}/>)}
      </>
    );
};

export default ReviewsSection;