// components/SEOHeader.js
import Head from 'next/head';

export default function SEOHeader({ title, description }) {
  
  // මේවා ඔබේ website එකේ පොදු විස්තර (Defaults)
  const defaultTitle = "Chani Creations";
  const defaultDesc = "Looking for fast, affordable, and reliable graphic design? Chani Creations specializes in eye-catching custom logos, branding, and social media visuals.";
  const defaultImage = "/img/logo_w.png"; // public folder එකේ ඇති පින්තූරයක්

  return (
    <Head>
      {/* Title එක pass කරලා තිබුනොත් ඒක පෙන්නනවා, නැත්නම් default එක පෙන්නනවා */}
      <title>{title ? `${title} | ${defaultTitle}` : defaultTitle}</title>
      
      <meta name="description" content={description || defaultDesc} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="/img/logo_w.png" />
      
      {/* Social Media / Open Graph Tags */}
      <meta property="og:title" content={title || defaultTitle} />
      <meta property="og:description" content={description || defaultDesc} />
      <meta property="og:image" content={defaultImage} />
      <meta property="og:type" content="website" />
      
      {/* Theme Color */}
      <meta name="theme-color" content="#ffffff" />
    </Head>
  );
}