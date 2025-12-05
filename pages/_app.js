// pages/_app.js
import "@/styles/globals.css";
import SEOHeader from "@/components/SEOHeader"; // ඔයාගේ SEO එක

export default function App({ Component, pageProps }) {

  return (
    <>
      <SEOHeader />
      <Component {...pageProps} />
    </>
  );
}