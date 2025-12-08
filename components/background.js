// components/background.js
import React, { useEffect, useRef } from 'react';


export const Background1 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let cars = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Car {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = initial ? Math.random() * canvas.width : -Math.random() * 500;
        this.y = Math.random() * canvas.height;
        
        // වේගය ගොඩක් අඩු කළා (Smooth movement)
        this.speed = Math.random() * 2 + 0.5; 
        
        this.width = Math.random() * 100 + 50;
        this.height = Math.random() * 2 + 1; // සිහින් රේඛා

        // --- වර්ණ ඉතාමත් ලාවට (Low Opacity) ---
        // අන්තිම අගය (0.1, 0.15) කියන්නේ Opacity එක. එය 1ට ලං වෙන තරමට තදයි. 0ට ලං වෙන තරමට ලා පාටයි.
        
        // Dark Mode: තද නිල් (ඉතාම ලාවට)
        const darkColors = [
            'rgba(30, 58, 138, 0.15)', // Very faint Dark Blue
            'rgba(29, 78, 216, 0.15)', 
            'rgba(37, 99, 235, 0.15)'
        ]; 
        
        // Light Mode: ලා නිල් (ඉතාම ලාවට)
        const lightColors = [
            'rgba(125, 211, 252, 0.3)', // Very faint Sky Blue
            'rgba(56, 189, 248, 0.3)', 
            'rgba(14, 165, 233, 0.3)'
        ];

        const colors = isDarkMode ? darkColors : lightColors;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.speed;
        if (this.x > canvas.width) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        // Shadow/Glow effect එක අයින් කළා ඇස් වලට අමාරු නිසා
        // ctx.shadowBlur = 0; 
        
        ctx.fillStyle = this.color;
        
        const radius = this.height / 2;
        ctx.roundRect(this.x, this.y, this.width, this.height, radius);
        ctx.fill();
      }
    }

    const initCars = () => {
      cars = [];
      // රේඛා ගණන 20ට අඩු කළා (තිරය පිරෙන්නේ නැති වෙන්න)
      const carCount = 20; 
      for (let i = 0; i < carCount; i++) {
        cars.push(new Car());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      cars.forEach((car) => {
        car.update();
        car.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    initCars();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

export const Background2 = ({ isDarkMode }) => {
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
        this.x = Math.random() * canvas.width;
        this.y = isInitial ? Math.random() * canvas.height : canvas.height + Math.random() * 50;
        
        // වේගය සහ දිශාව
        this.vy = -(Math.random() * 1.5 + 0.5); 
        this.vx = (Math.random() - 0.5) * 1;
        
        this.size = Math.random() * 2.5 + 0.5;
        this.life = Math.random() * 0.5 + 0.4;
        this.decay = Math.random() * 0.005 + 0.002;

        // වර්ණ තේමාව (Cybersecurity වලට ගැළපෙන ලෙස සකසා ඇත)
        const darkColors = ['0, 255, 150', '0, 200, 255', '50, 50, 255']; // Neon Green/Blue for Dark
        const lightColors = ['255, 80, 0', '255, 140, 0', '200, 50, 50']; // Ember/Orange for Light

        const colors = isDarkMode ? darkColors : lightColors;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;

        if (this.life <= 0 || this.y < -10) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${this.color}, 0.8)`;
        
        ctx.fillStyle = `rgba(${this.color}, ${this.life})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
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
export const Background3 = ({ isDarkMode }) => {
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
export const Background4 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let increment = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Wave එකේ සැකසුම් (Configuration)
    const waves = [
      {
        y: canvas.height / 2,
        length: 0.01,
        amplitude: 100,
        speed: 0.01,
        color: isDarkMode ? 'rgba(0, 255, 255, 0.2)' : 'rgba(0, 100, 200, 0.2)' // Cyan / Blue
      },
      {
        y: canvas.height / 2,
        length: 0.02,
        amplitude: 50,
        speed: 0.02,
        color: isDarkMode ? 'rgba(0, 150, 255, 0.2)' : 'rgba(50, 50, 150, 0.2)' // Blue / Dark Blue
      },
      {
        y: canvas.height / 2,
        length: 0.005,
        amplitude: 150,
        speed: 0.005,
        color: isDarkMode ? 'rgba(50, 255, 150, 0.1)' : 'rgba(255, 100, 0, 0.1)' // Green / Orange
      }
    ];

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      increment += 0.01;

      waves.forEach((wave, i) => {
        ctx.beginPath();
        
        ctx.moveTo(0, canvas.height / 2);

        for (let i = 0; i < canvas.width; i++) {
          // Sine Wave Formula: y = sin(x * length + time) * amplitude
          ctx.lineTo(
            i, 
            wave.y + Math.sin(i * wave.length + increment * (i % 2 === 0 ? 1 : -1) + i * 0.002) * wave.amplitude * Math.sin(increment)
          );
        }

        // Wave එක පහළට පුරවන්න (Fill)
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.fillStyle = wave.color;
        ctx.fill();
        
        // Line එක අඳින්න (Stroke)
        ctx.strokeStyle = wave.color.replace('0.2)', '0.8)').replace('0.1)', '0.5)'); // තද පාටක් line එකට
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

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
export const Background5 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Matrix Rain සැකසුම්
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = new Array(columns).fill(1);

    const characters = '010101100110';

    const draw = () => {
      // වෙනස: පසුබිම වර්ණයකින් පුරවන්නේ නැතුව සම්පූර්ණයෙන්ම clear කරනවා.
      // එවිට පසුබිම transparent වේ.
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        
        const color = isDarkMode 
            ? '#06b6d4' 
            : '#0369a1'; 

        // අහඹු Highlight
        if (Math.random() > 0.98) {
            ctx.fillStyle = isDarkMode ? '#fff' : '#000';
        } else {
            ctx.fillStyle = color;
        }

        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    };

    let lastTime = 0;
    const fps = 30;
    const nextFrame = 1000 / fps;

    const animate = (currentTime) => {
        const deltaTime = currentTime - lastTime;
        
        if (deltaTime > nextFrame) {
            draw();
            lastTime = currentTime;
        }
        
        animationFrameId = requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      // පසුබිම සම්පූර්ණයෙන්ම විනිවිද පෙනෙන නිසා යටින් ඇති දේවල් පෙනේ
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};
export const Background6 = ({ isDarkMode }) => {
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

    class Shape {
      constructor() {
        this.reset(true);
      }

      reset(isInitial = false) {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        
        // නිර්මාණාත්මක හැඩතල හෙමින් පාවෙන්න ඕන
        this.vx = (Math.random() - 0.5) * 0.5; 
        this.vy = (Math.random() - 0.5) * 0.5;
        
        this.size = Math.random() * 30 + 10; // විවිධ ප්‍රමාණයේ හැඩතල
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;

        // Design Tool Colors (Pink, Purple, Cyan, Yellow)
        const colors = isDarkMode 
            ? ['#ff007f', '#7f00ff', '#00ffff', '#ffff00'] // Neon colors for Dark Mode
            : ['#ff99cc', '#cc99ff', '#99ccff', '#ffcc99']; // Pastel colors for Light Mode

        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        // හැඩතල වර්ගය (0: Circle, 1: Square, 2: Triangle)
        this.type = Math.floor(Math.random() * 3);
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        // තිරයෙන් එළියට ගියොත් විරුද්ධ පැත්තෙන් එන්න
        if (this.x < -50) this.x = canvas.width + 50;
        if (this.x > canvas.width + 50) this.x = -50;
        if (this.y < -50) this.y = canvas.height + 50;
        if (this.y > canvas.height + 50) this.y = -50;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = this.color;
        ctx.globalAlpha = isDarkMode ? 0.15 : 0.3; // පාරදෘශ්‍යභාවය (Transparency)

        ctx.beginPath();
        if (this.type === 0) {
            // Circle
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        } else if (this.type === 1) {
            // Square
            ctx.rect(-this.size, -this.size, this.size * 2, this.size * 2);
        } else if (this.type === 2) {
            // Triangle
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size, this.size);
            ctx.lineTo(-this.size, this.size);
            ctx.closePath();
        }
        
        ctx.fill();
        ctx.restore();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < 50; i++) {
        particles.push(new Shape());
      }
    };

    const animate = () => {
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
export const Background7 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let drops = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class RainDrop {
      constructor() {
        this.reset(true);
      }

      reset(isInitial = false) {
        this.x = Math.random() * canvas.width;
        this.y = isInitial ? Math.random() * canvas.height : -10;
        
        // Z-index වගේ දෙයක් (ගැඹුර) - 1 ඉස්සරහ, 0 පිටුපස
        this.z = Math.random(); 
        
        // වේගය (ළඟ තියෙන ඒවා වේගයෙන්, ඈත ඒවා හෙමින්)
        this.speed = this.z * 10 + 5; 
        this.length = this.z * 15 + 10;
        
        // පාට (Colors)
        const rainColor = isDarkMode ? '0, 255, 255' : '0, 100, 255'; // Cyan or Blue
        this.color = `rgba(${rainColor}, ${this.z * 0.5 + 0.1})`;
        
        this.width = this.z * 2;
      }

      update() {
        this.y += this.speed;

        // වැස්ස බිමට වැටුනාම ආයේ උඩට යවන්න
        if (this.y > canvas.height) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.width;
        ctx.lineCap = 'round';
        
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + this.length);
        ctx.stroke();
      }
    }

    const initRain = () => {
      drops = [];
      // වැහි බිංදු 150ක් පමණ
      for (let i = 0; i < 150; i++) {
        drops.push(new RainDrop());
      }
    };

    const animate = () => {
      // Clear Canvas with slight fade for trails if needed, but for rain clear is better
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      drops.forEach((drop) => {
        drop.update();
        drop.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    initRain();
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
export const Background8 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let hue = 0; // වර්ණ වෙනස් වීම සඳහා

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // අංශු (Particles) පන්තිය
    class Particle {
      constructor() {
        this.reset();
        this.history = []; // පරණ පිහිටීම් මතක තියාගන්න (නැට්ට සඳහා)
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 2 - 1; // අහඹු දිශාවකට
        this.speedY = Math.random() * 2 - 1;
        this.life = Math.random(); // කොච්චර වෙලා තියෙනවද කියල
        this.hueOffset = Math.random() * 50; // එක් එක් අංශුවට අනන්‍ය වර්ණයක්
        this.history = []; // Reset වූ විට නැට්ටද මකන්න
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.01;

        // ඉතිහාසය (History) යාවත්කාලීන කිරීම - නැට්ට සඳහා
        this.history.push({ x: this.x, y: this.y });
        // නැට්ටේ දිග පාලනය කරන්න (කොටස් 15ක් පමණ)
        if (this.history.length > 15) {
          this.history.shift(); // පරණම කොටස ඉවත් කරන්න
        }

        // තිරයෙන් එළියට ගියොත් හෝ මැකුනොත් නැවත හදන්න
        if (this.life <= 0 || this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.reset();
        }
      }

      draw() {
        // නැට්ට (Trail) ඇඳීම
        for (let i = 0; i < this.history.length; i++) {
          const point = this.history[i];
          const ratio = i / this.history.length; // 0 (නැට්ටේ අග) සිට 1 (නැට්ටේ මුල) දක්වා
          
          ctx.beginPath();
          // නැට්ට අගට යනකොට රවුම පොඩි වෙන්න
          ctx.arc(point.x, point.y, this.size * ratio, 0, Math.PI * 2); 
          // නැට්ට අගට යනකොට මැකී යන්න (opacity අඩු කරන්න)
          ctx.fillStyle = `hsla(${hue + this.hueOffset}, 100%, 70%, ${this.life * ratio * 0.3})`;
          ctx.fill();
        }

        // ප්‍රධාන අංශුව (Head) ඇඳීම
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue + this.hueOffset}, 100%, 70%, ${this.life})`;
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < 80; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      // පසුබිම පිරිසිදු කරන්න (Clear Canvas) - එවිට background එක transparent වේ
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      hue += 0.5; // වර්ණ චක්‍රය කරකවන්න

      particles.forEach((p) => {
        p.update();
        p.draw();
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
export const Background9 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    
    // මවුස් එකේ පිහිටීම ලබා ගැනීම
    const handleMouseMove = (e) => {
      // Sensitivity එක පොඩ්ඩක් අඩු කළා (වඩා smooth වෙන්න)
      mouseRef.current.x = (e.clientX - window.innerWidth / 2) * 0.0005;
      mouseRef.current.y = (e.clientY - window.innerHeight / 2) * 0.0005;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(); // ප්‍රමාණය වෙනස් වුනාම ආයේ හදන්න
    };

    window.addEventListener('resize', resizeCanvas);
    
    // 3D අංශු පන්තිය
    class Particle {
      constructor(x, y) {
        this.x = x; 
        this.y = y; 
        this.z = 0; 
        
        this.rx = 0; 
        this.ry = 0; 
        this.rz = 0; 

        this.size = 1.5;
        // පාට (Cyber/Tech වර්ණ)
        const colors = isDarkMode 
            ? ['#00f2ff', '#00c3ff', '#ffffff'] // Cyan/White for Dark
            : ['#ff0055', '#aa00ff', '#222222']; // Pink/Purple/Dark for Light
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      rotate(mouseX, mouseY) {
        // මවුස් එක අනුව කරකැවීම (Rotation Matrix)
        const angleY = mouseX * 2 + Math.sin(Date.now() * 0.001) * 0.3; // Rotation angle
        const angleX = mouseY * 2;

        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        // Y අක්ෂය වටා කරකැවීම
        const x1 = this.x * cosY - this.z * sinY;
        const z1 = this.z * cosY + this.x * sinY;

        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        // X අක්ෂය වටා කරකැවීම
        const y2 = this.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + this.y * sinX;

        this.rx = x1;
        this.ry = y2;
        this.rz = z2;
      }

      draw() {
        const perspective = 800;
        // Camera distance එක 400 ඉඳන් 600ට වැඩි කළා, අකුරු තව ටිකක් ඈතින් පේන්න (එතකොට කැපෙන්නේ නෑ)
        const scale = perspective / (perspective + this.rz + 600); 

        const x2d = this.rx * scale + canvas.width / 2;
        const y2d = this.ry * scale + canvas.height / 2;

        const alpha = Math.max(0.1, scale); 
        const size = this.size * scale;

        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.arc(x2d, y2d, size, 0, Math.PI * 2);
        ctx.fill();
        
        if (scale > 1) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        } else {
            ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
      }
    }

    const initParticles = () => {
      particles = [];
      
      const tmpCanvas = document.createElement('canvas');
      const tmpCtx = tmpCanvas.getContext('2d');
      tmpCanvas.width = canvas.width;
      tmpCanvas.height = canvas.height;

      // --- Font Size Adjustment (Fix for Cropping) ---
      // තිරයේ ප්‍රමාණය අනුව font size එක හදනවා. නමුත් 150px ට වඩා ලොකු වෙන්න දෙන්නේ නෑ.
      let fontSize = Math.min(canvas.width / 8, 150); 
      tmpCtx.font = `900 ${fontSize}px sans-serif`;
      
      // අකුරු වල පළල මනිනවා
      const text = "Chani Creations";
      const textMetrics = tmpCtx.measureText(text);
      
      // අකුරු වල පළල තිරයේ පළලෙන් 90% කට වඩා වැඩි නම්, font size එක තවත් අඩු කරනවා
      if (textMetrics.width > canvas.width * 0.9) {
        fontSize = fontSize * ((canvas.width * 0.9) / textMetrics.width);
        tmpCtx.font = `900 ${fontSize}px sans-serif`;
      }

      tmpCtx.textAlign = 'center';
      tmpCtx.textBaseline = 'middle';
      tmpCtx.fillStyle = 'white';
      tmpCtx.fillText(text, canvas.width / 2, canvas.height / 2);

      const imageData = tmpCtx.getImageData(0, 0, canvas.width, canvas.height).data;
      
      // ජංගම දුරකථන වලදි performance හොඳ වෙන්න gap එක වෙනස් කරනවා
      const gap = canvas.width < 600 ? 2 : 3; 

      for (let y = 0; y < canvas.height; y += gap) {
        for (let x = 0; x < canvas.width; x += gap) {
          const index = (y * canvas.width + x) * 4;
          const alpha = imageData[index + 3];
          
          if (alpha > 128) {
            const pX = x - canvas.width / 2;
            const pY = y - canvas.height / 2;
            particles.push(new Particle(pX, pY));
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p) => {
        p.rotate(mouseRef.current.x, mouseRef.current.y);
        p.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};
export const Background10 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let stars = [];
    let speed = 20; // ගමන් කරන වේගය

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // තරුව (Star) පන්තිය - 3D අවකාශය හරහා ගමන් කිරීමට
    class Star {
      constructor() {
        this.reset();
        this.history = []; // නැට්ට සඳහා පරණ පිහිටීම්
      }

      reset() {
        // තිරයේ මැදට සාපේක්ෂව x, y පිහිටුම් (Random coordinates centered around 0,0)
        this.x = (Math.random() - 0.5) * canvas.width * 2; 
        this.y = (Math.random() - 0.5) * canvas.height * 2;
        // ගැඹුර (Depth) - ඈත සිට ළඟට එන්න
        this.z = Math.random() * canvas.width; 
        this.pz = this.z; // කලින් තිබුනු ගැඹුර
        this.history = [];
        this.hue = Math.random() * 50 + 200; // නිල්/සුදු වර්ණ පරාසයක්
      }

      update() {
        // තිරය දෙසට එන්න (Z අගය අඩු කරන්න)
        this.z -= speed;

        // තිරය පහු කරන් ගියාම නැවත ඈතින් පටන් ගන්න
        if (this.z <= 1) {
          this.reset();
          this.z = canvas.width;
          this.history = [];
        }

        // 3D සිට 2D පරිවර්තනය (Perspective Projection)
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        const sx = (this.x / this.z) * canvas.width + cx; // Screen X
        const sy = (this.y / this.z) * canvas.width + cy; // Screen Y

        // ඉතිහාසය (History) යාවත්කාලීන කිරීම - නැට්ට සඳහා
        this.history.push({ x: sx, y: sy, z: this.z });

        // නැට්ටේ දිග පාලනය (කොටස් 10ක් පමණ - වේගය වැඩි නිසා දිගට පෙනේ)
        if (this.history.length > 10) {
          this.history.shift();
        }
      }

      draw() {
        // නැට්ට (Trail) ඇඳීම
        const length = this.history.length;
        
        for (let i = 0; i < length; i++) {
          const point = this.history[i];
          // ඈත ඉඳන් ළඟට එනකොට ලොකු වෙන්න (Scale based on depth)
          const size = (1 - point.z / canvas.width) * 4; 
          const opacity = i / length; // නැට්ටේ අග බොඳ වෙන්න

          ctx.beginPath();
          ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
          
          // Warp Speed එකේදි ටිකක් දීප්තිමත් සුදු/නිල් පාටක්
          const color = isDarkMode ? `hsla(${this.hue}, 100%, 80%, ${opacity})` : `hsla(${this.hue}, 100%, 40%, ${opacity})`;
          ctx.fillStyle = color;
          ctx.fill();
        }
      }
    }

    const initStars = () => {
      stars = [];
      // තරු ගණන
      for (let i = 0; i < 400; i++) {
        stars.push(new Star());
      }
    };

    const animate = () => {
      // පසුබිම පිරිසිදු කරන්න (Transparent Background)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      stars.sort((a, b) => b.z - a.z); // ඈත තරු මුලින් ඇඳලා ළඟ තරු උඩින් අඳින්න (Depth sorting)

      stars.forEach((star) => {
        star.update();
        star.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    initStars();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

export const Background11 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let flowField = [];
    const numberOfParticles = 800;
    const cellSize = 20;
    let rows, cols;
    let hue = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.floor(canvas.width / cellSize);
      rows = Math.floor(canvas.height / cellSize);
      initParticles();
    };

    // වෙනස්කම 1: ගණිතමය සමීකරණය වෙනස් කිරීම
    const calculateFlowField = (time) => {
      flowField = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
    
          // Smooth circular noise-like effect (no vertical/horizontal lines)
          const nx = x / cols - 0.5;
          const ny = y / rows - 0.5;
    
          const angle =
            Math.sin((nx * 3 + time) * 0.7) +
            Math.cos((ny * 3 + time) * 0.7) +
            Math.sin((nx + ny + time) * 0.4);
    
          flowField.push(angle);
        }
      }
    };

    class Particle {
      constructor() {
        this.reset(true);
        this.history = [];
      }

      reset(randomPos = false) {
        this.x = randomPos ? Math.random() * canvas.width : Math.random() * canvas.width;
        this.y = randomPos ? Math.random() * canvas.height : Math.random() * canvas.height;
        this.speedX = 0;
        this.speedY = 0;
        this.speedModifier = Math.random() * 2 + 0.5; // වේගය මදක් වෙනස් කළා
        this.history = [];
        this.timer = Math.random() * 100;
        this.maxHistory = Math.random() * 10 + 5;
      }

      update(flowField) {
        // Canvas සීමාවෙන් පිටතට ගිය අංශු නැවත සැකසීමේදී දෝෂ මග හැරීමට ආරක්ෂිත පියවරක්
        const x = Math.floor(this.x / cellSize);
        const y = Math.floor(this.y / cellSize);
        
        // Array index එක සීමාව ඉක්මවා යාම වැළැක්වීම
        let index = x + y * cols;
        if (index < 0 || index >= flowField.length) index = 0;

        const angle = flowField[index] || 0;

        this.speedX = Math.cos(angle) * this.speedModifier;
        this.speedY = Math.sin(angle) * this.speedModifier;

        this.x += this.speedX;
        this.y += this.speedY;

        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > this.maxHistory) {
          this.history.shift();
        }

        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        if (this.history.length < 2) return;

        ctx.beginPath();
        ctx.moveTo(this.history[0].x, this.history[0].y);
        for (let i = 1; i < this.history.length; i++) {
          ctx.lineTo(this.history[i].x, this.history[i].y);
        }

        const colorHue = (hue + this.x * 0.1) % 360;
        const saturation = isDarkMode ? '100%' : '70%';
        const lightness = isDarkMode ? '60%' : '40%';
        
        ctx.strokeStyle = `hsla(${colorHue}, ${saturation}, ${lightness}, 0.5)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
      }
    };

    let time = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      calculateFlowField(time * 0.005); // කාලය ගලා යන වේගයද මදක් අඩු කළා (Smooth බවට)
      
      particles.forEach((particle) => {
        particle.update(flowField);
        particle.draw();
      });

      time++;
      hue += 0.2;
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDarkMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};