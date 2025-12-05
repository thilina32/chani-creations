import { 
    Phone, Facebook,Youtube
  } from 'lucide-react';
import Image from 'next/image'
const Footer = ({ isDarkMode }) => {
  return (
    <footer className={`relative z-10 pt-20 pb-10 border-t ${isDarkMode ? 'bg-black border-gray-800 text-gray-300' : 'bg-gray-100 border-gray-200 text-gray-600'}`}>
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Image src="/img/logo_w.png" alt="logo" width={32} height={32}/>
                </div>
                <span className={`text-2xl font-bold tracking-wide ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  CHANI <span className="text-blue-500">CREATIONS</span>
                </span>
             </div>
             <p className="mb-6 leading-relaxed">
               Elevating brands through creative excellence. We specialize in logos, thumbnails, and digital art that captures attention and drives results.
             </p>
             <div className="flex gap-4">
                {/* Facebook */}
                <a 
                  href="https://www.facebook.com/share/1A1zeuVSRW/?mibextid=wwXIfr" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-all ${isDarkMode ? 'bg-gray-800 hover:bg-blue-600 text-white' : 'bg-white hover:bg-blue-600 text-gray-700 hover:text-white shadow-md'}`}
                >
                  <Facebook size={18} />
                </a>

                {/* TikTok (SVG Icon) */}
                <a 
                  href="https://www.tiktok.com/@chani.creations?_r=1&_t=ZS-91rURPojiCH" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-all flex items-center justify-center ${isDarkMode ? 'bg-gray-800 hover:bg-black text-white' : 'bg-white hover:bg-black text-gray-700 hover:text-white shadow-md'}`}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>

                {/* YouTube */}
                <a 
                  href="https://youtube.com/@chanicreations?si=RvxpE6ZfSN9EKarY" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-all ${isDarkMode ? 'bg-gray-800 hover:bg-red-600 text-white' : 'bg-white hover:bg-red-600 text-gray-700 hover:text-white shadow-md'}`}
                >
                  <Youtube size={18} />
                </a>

                {/* WhatsApp / Phone */}
                <a 
                  href="https://wa.me/+94771853633" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`p-3 rounded-full transition-all ${isDarkMode ? 'bg-gray-800 hover:bg-green-500 text-white' : 'bg-white hover:bg-green-500 text-gray-700 hover:text-white shadow-md'}`}
                >
                  <Phone size={18} />
                </a>
              </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`text-lg font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Quick Links</h4>
            <ul className="space-y-4">
              <li><a href="/#home" className="hover:text-blue-500 transition-colors">Home</a></li>
              <li><a href="/#services" className="hover:text-blue-500 transition-colors">Services</a></li>
              <li><a href="/#portfolio" className="hover:text-blue-500 transition-colors">Portfolio</a></li>
              <li><a href="/#reviews" className="hover:text-blue-500 transition-colors">Reviews</a></li>
              <li><a href="/#contact" className="hover:text-blue-500 transition-colors">Contact</a></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className={`text-lg font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Services</h4>
            <ul className="space-y-4">
              <li className="hover:text-blue-500 transition-colors cursor-pointer">Logo Design</li>
              <li className="hover:text-blue-500 transition-colors cursor-pointer">Brand Identity</li>
              <li className="hover:text-blue-500 transition-colors cursor-pointer">YouTube Thumbnails</li>
              <li className="hover:text-blue-500 transition-colors cursor-pointer">Social Media Posts</li>
              <li className="hover:text-blue-500 transition-colors cursor-pointer">Photo Editing</li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className={`border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} mb-8`}></div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <p>© 2026 CHANI CREATIONS. All rights reserved.</p>
          
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
            <span className="hidden md:block w-1 h-1 bg-gray-500 rounded-full"></span>
            <span className="flex items-center gap-1">
              Developed & Powered by 
              <a href="https://wa.me/+94719036042" target="_blank" rel="noopener noreferrer" className="text-blue-500 font-bold hover:underline">
                Thilina kavishan
              </a>
            </span>
            <span className="hidden md:block w-1 h-1 bg-gray-500 rounded-full"></span>
            
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
