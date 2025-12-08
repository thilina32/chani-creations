// components/ThemeManager.js
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamic Imports (අවශ්‍ය වූ විට පමණක් ලෝඩ් වේ)
const Bg1 = dynamic(() => import('./background').then(mod => mod.Background1), { ssr: false });
const Bg2 = dynamic(() => import('./background').then(mod => mod.Background2), { ssr: false });
const Bg3 = dynamic(() => import('./background').then(mod => mod.Background3), { ssr: false });
const Bg4 = dynamic(() => import('./background').then(mod => mod.Background4), { ssr: false });
const Bg5 = dynamic(() => import('./background').then(mod => mod.Background5), { ssr: false });
const Bg6 = dynamic(() => import('./background').then(mod => mod.Background6), { ssr: false });
const Bg7 = dynamic(() => import('./background').then(mod => mod.Background7), { ssr: false });
const Bg8 = dynamic(() => import('./background').then(mod => mod.Background8), { ssr: false });
const Bg9 = dynamic(() => import('./background').then(mod => mod.Background9), { ssr: false });
const Bg10 = dynamic(() => import('./background').then(mod => mod.Background10), { ssr: false });
const Bg11 = dynamic(() => import('./background').then(mod => mod.Background11), { ssr: false });

const Ef1 = dynamic(() => import('./Effects').then(mod => mod.Ef1), { ssr: false });
const Ef2 = dynamic(() => import('./Effects').then(mod => mod.Ef2), { ssr: false });
const Ef3 = dynamic(() => import('./Effects').then(mod => mod.Ef3), { ssr: false });
const Ef4 = dynamic(() => import('./Effects').then(mod => mod.Ef4), { ssr: false });
const Ef5 = dynamic(() => import('./Effects').then(mod => mod.Ef5), { ssr: false });
const Ef6 = dynamic(() => import('./Effects').then(mod => mod.Ef6), { ssr: false });
const Ef7 = dynamic(() => import('./Effects').then(mod => mod.Ef7), { ssr: false });
const Ef8 = dynamic(() => import('./Effects').then(mod => mod.Ef8), { ssr: false });

export default function ThemeManager({ isDarkMode }) {
    const [settings, setSettings] = useState({
        bgEnabled: true,
        bgType: 'bg3',
        effectEnabled: false,
        effectType: 'none'
    });

    useEffect( () => {
        async function loadEf() {
            try {
                const res = await fetch(`/api/ef`);
                
                if (!res.ok) {
                  throw new Error('Network response was not ok');
                }
                const data = await res.json();
                setSettings(data);
            } catch (error) {
                console.error("Error fetching creations:", error);
            }
        }
        loadEf()
        
    }, []);

    return (
        <>
            {/* Background Layer (-z-index) */}
            {settings.bgEnabled && (
                <>
                    {settings.bgType === 'bg1' && <Bg1 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg2' && <Bg2 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg3' && <Bg3 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg4' && <Bg4 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg5' && <Bg5 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg6' && <Bg6 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg7' && <Bg7 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg8' && <Bg8 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg9' && <Bg9 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg10' && <Bg10 isDarkMode={isDarkMode} />}
                    {settings.bgType === 'bg11' && <Bg11 isDarkMode={isDarkMode} />}
                </>
            )}

            {/* Effect Layer (+z-index) */}
            {settings.effectEnabled && (
                <>
                    {settings.effectType === 'ef1' && <Ef1 />}
                    {settings.effectType === 'ef2' && <Ef2 />}
                    {settings.effectType === 'ef3' && <Ef3 />}
                    {settings.effectType === 'ef4' && <Ef4 />}
                    {settings.effectType === 'ef5' && <Ef5 />}
                    {settings.effectType === 'ef6' && <Ef6 />}
                    {settings.effectType === 'ef7' && <Ef7 />}
                    {settings.effectType === 'ef8' && <Ef8 />}
                </>
            )}
        </>
    );
}