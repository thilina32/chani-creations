import React, { useState } from 'react';
import { 
  Phone, Mail, Send, Facebook, Youtube 
} from 'lucide-react';
import Alert from '@/components/alert';

const ContactSection = ({ isDarkMode }) => {
    const [walert, setwAlert] = useState(null); // Success Message සඳහා Alert එක තියාගමු
    const [formData, setFormData] = useState({ name: '', contact: '', message: '' });
    
    // 1. Validation Error එක සඳහා අලුත් State එකක්
    const [contactError, setContactError] = useState(''); 
  
    const handleSubmit = async (e) => {
      e.preventDefault();
      setContactError(''); // මුලින්ම පරණ Error අයින් කරනවා
  
      // --- VALIDATION LOGIC ---
      const contactInput = formData.contact.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      // Phone: 071... (10 digits) OR 947... (11 digits) OR +94...
      const phoneRegex = /^(0\d{9}|94\d{9}|\+94\d{9})$/;

      if (!emailRegex.test(contactInput) && !phoneRegex.test(contactInput)) {
          // Alert එක වෙනුවට State එක update කරනවා
          setContactError("Please enter a valid Email or Phone Number (e.g., 071..., 94...).");
          return; 
      }
      // ------------------------

      try {
        const res = await fetch('/api/msg', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
  
        if (res.ok) {
          setwAlert(`Thank you ${formData.name}! We have received your message.`);
          setFormData({ name: '', contact: '', message: '' }); 
          setContactError(''); // Success වුනාම Error එක අයින් කරනවා
        } else {
          setwAlert("Something went wrong. Please try again later.");
        }
  
      } catch (error) {
        console.error("Error sending message:", error);
        setwAlert("Failed to send message.");
      }
    };
  
    return (
      <section id="contact" className={`py-20 px-6 relative z-10 ${isDarkMode ? 'bg-transparent' : 'bg-transparent'}`}>
        <div className="container mx-auto max-w-5xl">
          <div className={`rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row backdrop-blur-md ${isDarkMode ? 'bg-gray-900/80' : 'bg-white/80'}`}>
            
            {/* Contact Info Side (No Changes) */}
            <div className="md:w-5/12 p-8 bg-gradient-to-br from-blue-600 to-purple-700 text-white flex flex-col justify-between relative overflow-hidden">
               <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
               <div className="absolute bottom-10 right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
               
               <div>
                 <h3 className="text-3xl font-bold mb-6">Contact Us</h3>
                 <p className="text-blue-100 mb-8">Reach out to us for any inquiries.</p>
                 <div className="space-y-6">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm"><Phone size={20} /></div>
                     <div><p className="text-xs text-blue-200">Phone / WhatsApp</p><p className="font-semibold">+94 76 243 9255</p></div>
                   </div>
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm"><Mail size={20} /></div>
                     <div><p className="text-xs text-blue-200">Email</p><p className="font-semibold break-all">chanidusankalpa24@gmail.com</p></div>
                   </div>
                 </div>
               </div>
  
               <div className="mt-12 flex gap-4">
                  <a href="https://www.facebook.com/share/1A1zeuVSRW/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/20 rounded-full hover:bg-white/40 cursor-pointer transition flex items-center justify-center text-white"><Facebook size={20} /></a>
                  <a href="https://www.tiktok.com/@chani.creations?_r=1&_t=ZS-91rURPojiCH" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/20 rounded-full hover:bg-white/40 cursor-pointer transition flex items-center justify-center text-white">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
                  </a>
                  <a href="https://youtube.com/@chanicreations?si=RvxpE6ZfSN9EKarY" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/20 rounded-full hover:bg-white/40 cursor-pointer transition flex items-center justify-center text-white"><Youtube size={20} /></a>
               </div>
            </div>
  
            {/* Form Side */}
            <div className="md:w-7/12 p-8 md:p-12">
              <h3 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Send us a message</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Name Input */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Your Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className={`w-full p-3 rounded-lg outline-none transition-all focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                    placeholder="John Doe"
                  />
                </div>

                {/* --- 2. Contact Input with Error Message --- */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                      <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Email or WhatsApp
                      </label>
                      
                      
                  </div>
                      {/* 🔴 Error Message Display Here */}
                      {contactError && (
                          <span className="text-red-500 text-xs font-semibold animate-pulse">
                              {contactError}
                          </span>
                      )}
                  <input 
                    type="text" 
                    required
                    value={formData.contact}
                    onChange={(e) => {
                        setFormData({...formData, contact: e.target.value});
                        if(contactError) setContactError(''); // Type කරද්දී Error එක අයින් වෙනවා
                    }}
                    // Error එකක් තියෙනවා නම් Border එක රතු පාට වෙනවා
                    className={`w-full p-3 rounded-lg outline-none transition-all focus:ring-2 
                    ${contactError 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10 text-red-900 dark:text-red-100' 
                        : (isDarkMode ? 'bg-gray-800 text-white border-gray-700 focus:ring-blue-500' : 'bg-white text-gray-900 border border-gray-200 focus:ring-blue-500')
                    } ${isDarkMode && !contactError ? 'border-gray-700' : 'border-gray-200'}`}
                    placeholder="example@mail.com / 077xxxxxxx"
                  />
                </div>
                {/* ----------------------------------------- */}

                {/* Message Input */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Message</label>
                  <textarea 
                    rows="4"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className={`w-full p-3 rounded-lg outline-none transition-all focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                    placeholder="Tell us what you need..."
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Send Message <Send size={18} />
                </button>
              </form>
            </div>
  
          </div>
        </div>
        {walert && (<Alert text={walert} thisState={setwAlert} isDarkMode={isDarkMode}/>)}
      </section>
    );
};
export default ContactSection;