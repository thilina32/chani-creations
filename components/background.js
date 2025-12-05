import React, { useEffect, useRef } from 'react';


const Background3 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(isInitial = false) {
        // අහඹු ස්ථාන (Random Position)
        this.x = Math.random() * canvas.width;
        // මුලින්ම screen එක පුරාම, නැත්නම් ඉහළින් පටන් ගනී (-height සිට 0 දක්වා)
        this.y = isInitial ? Math.random() * canvas.height : -Math.random() * 100;
        
        // වේගය: පහළට වැටෙන නිසා vy ධන අගයක් විය යුතුයි
        // සමහර ඒවා වේගෙන් (Shooting stars), සමහර ඒවා හිමින් (Distant stars)
        const isShootingStar = Math.random() > 0.8; 
        
        this.vy = isShootingStar ? Math.random() * 4 + 2 : Math.random() * 0.5 + 0.1;
        this.vx = (Math.random() - 0.5) * 0.2; // පොඩි හෙලවීමක්
        
        this.size = Math.random() * 2;
        this.tailLength = isShootingStar ? Math.random() * 20 + 10 : 0; // වලිගයක් (Trail)
        
        this.life = Math.random() * 0.5 + 0.5;
        this.decay = 0; // Space එකේ දිගටම තියෙන්න ඕන නිසා ඉක්මනින් මැකෙන්නෙ නෑ

        // Space Colors (Neon Blue, Cyan, White)
        const spaceColors = isDarkMode 
            ? ['255, 255, 255', '0, 255, 255', '100, 149, 237'] // White, Cyan, CornflowerBlue
            : ['30, 30, 100', '0, 100, 200', '100, 100, 100']; // Dark Blue/Gray for Light mode

        this.color = spaceColors[Math.floor(Math.random() * spaceColors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // තිරයෙන් පහළට ගියොත් ආයේ උඩින් එන්න
        if (this.y > canvas.height) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        
        // Shooting Star එකක් නම් වලිගය අඳින්න
        if (this.tailLength > 0) {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.vx * 5, this.y - this.tailLength);
            ctx.strokeStyle = `rgba(${this.color}, ${this.life * 0.5})`;
            ctx.lineWidth = this.size;
            ctx.stroke();
        }

        // තරුව (Star Head)
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        // Glowing Effect
        ctx.shadowBlur = this.tailLength > 0 ? 15 : 2; // Shooting stars glow more
        ctx.shadowColor = `rgba(${this.color}, 0.8)`;
        
        ctx.fillStyle = `rgba(${this.color}, ${this.life})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    const initParticles = () => {
      particles = [];
      // තරු 150ක් පමණ
      for (let i = 0; i < 150; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      // Trails පේන්න පොඩි fade effect එකක් (Clear කරනවා වෙනුවට උඩින් කළු පාට ලේයර් එකක් දානවා)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    initParticles();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none transition-opacity duration-1000"
      style={{ zIndex: 0 }}
    />
  );
};
export default Background3;