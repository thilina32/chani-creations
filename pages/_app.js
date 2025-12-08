// pages/_app.js
import "@/styles/globals.css";
import SEOHeader from "@/components/SEOHeader"; // ඔයාගේ SEO එක
import Effects from '@/components/ThemeManager.js';
export default function App({ Component, pageProps }) {

  return (
    <>
      <SEOHeader />
      <Component {...pageProps} />
    </>
  );
}