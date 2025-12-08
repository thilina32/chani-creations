// components/Effects.js
import React, { useEffect, useRef } from 'react';

// 1. හිම වැටෙන Effect එක (Snow)
export const Ef1 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let snowflakes = [];
    const numberOfSnowflakes = 20; // හිම පියලි ගණන (අවශ්‍ය නම් වැඩි කරන්න)

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Snowflake {
      constructor() {
        this.init(true); // මුලින්ම තිරය පුරාම හිම තියෙන්න ඕනේ
      }

      init(startRandom = false) {
        this.x = Math.random() * canvas.width;
        this.y = startRandom ? Math.random() * canvas.height : -10;
        
        this.depth = Math.random(); 
        this.size = (this.depth * 3) + 1.5; 
        
        this.speedY = (this.depth * 1.5) + 0.5; 
        
        this.swaySpeed = Math.random() * 0.02 + 0.005; 
        this.swayAmplitude = Math.random() * 20 + 10; 
        this.swayOffset = Math.random() * Math.PI * 2; // එකිනෙකට වෙනස් විදිහට වැනෙන්න
        
        this.opacity = (this.depth * 0.6) + 0.2; // ඈත ඒවා බොඳ වෙලා පේන්න
      }

      update(time) {
        this.y += this.speedY;
        this.x += Math.sin(time * this.swaySpeed + this.swayOffset) * 0.5;

        if (this.y > canvas.height) {
          this.init(false);
        }
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        // සුදු පාට හිම පියලි (White Snow)
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        
        // පොඩි Glow effect එකක් (ළඟ තියෙන ඒවාට විතරක්)
        if (this.depth > 0.8) {
             ctx.shadowBlur = 5;
             ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
        } else {
             ctx.shadowBlur = 0;
        }
        
        ctx.fill();
        ctx.shadowBlur = 0; // ඊළඟ ඒවාට බලපෑම නවත්වන්න
      }
    }

    const initSnowflakes = () => {
      snowflakes = [];
      for (let i = 0; i < numberOfSnowflakes; i++) {
        snowflakes.push(new Snowflake());
      }
    };

    let time = 0;
    const animate = () => {
      // පසුබිම මකන්න (Transparent Overlay)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      time++;
      snowflakes.forEach((snowflake) => {
        snowflake.update(time);
        snowflake.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    initSnowflakes();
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
      style={{ zIndex: 500 }} // Overlay එකක් නිසා zIndex එක ටිකක් වැඩි කළා (අවශ්‍ය නම් වෙනස් කරන්න)
    />
  );
};
const Emoji = ({ isDarkMode,c,e }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let items = [];
    const numberOfItems = c; // ලැග් නොවෙන්න ප්‍රමාණය 50කට අඩු කළා
    
    // වැටෙන අයිතම වර්ග (Snowflake, Tree, Santa Hat)
    const emojis = e; 

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class FallingItem {
      constructor() {
        this.init(true); 
      }

      init(startRandom = false) {
        this.x = Math.random() * canvas.width;
        // ඉමෝජි ලොකු නිසා පටන් ගන්නකොට ටිකක් උඩින් පටන් ගන්න (-50)
        this.y = startRandom ? Math.random() * canvas.height : -50;
        
        this.depth = Math.random(); 
        
        // ඉමෝජි වල ප්‍රමාණය (20px සිට 40px දක්වා) - හොඳට පේන්න
        this.size = (this.depth * 10) + 20; 
        
        // වැටෙන වේගය
        this.speedY = (this.depth * 2) + 1; 
        
        // හුළඟට වැනෙන ගතිය
        this.swaySpeed = Math.random() * 0.02 + 0.005; 
        this.swayAmplitude = Math.random() * 20 + 10; 
        this.swayOffset = Math.random() * Math.PI * 2; 
        
        this.opacity = (this.depth * 0.7) + 0.3; // ඈත ඒවා බොඳ වෙලා පේන්න
        
        // අහඹු ලෙස ඉමෝජියක් තෝරා ගැනීම
        this.emoji = emojis[Math.floor(Math.random() * emojis.length)];
      }

      update(time) {
        this.y += this.speedY;
        this.x += Math.sin(time * this.swaySpeed + this.swayOffset) * 0.5;

        // තිරයෙන් පහළට ගියාම නැවත උඩින් එන්න
        if (this.y > canvas.height + 50) {
          this.init(false);
        }
        // තිරයෙන් දෙපැත්තට ගියාම විරුද්ධ පැත්තෙන් එන්න
        if (this.x > canvas.width + 20) this.x = -20;
        if (this.x < -20) this.x = canvas.width + 20;
      }

      draw() {
        ctx.font = `${this.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // විනිවිද පෙනෙන ගතිය (Opacity) සැකසීම
        ctx.globalAlpha = this.opacity;
        
        // ඉමෝජි අඳින්න (fillText භාවිතා කර)
        ctx.fillText(this.emoji, this.x, this.y);
        
        // නැවත Opacity එක සාමාන්‍ය තත්ත්වයට පත් කිරීම
        ctx.globalAlpha = 1;
      }
    }

    const initItems = () => {
      items = [];
      for (let i = 0; i < numberOfItems; i++) {
        items.push(new FallingItem());
      }
    };

    let time = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      time++;
      items.forEach((item) => {
        item.update(time);
        item.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    initItems();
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
      style={{ zIndex: 500 }} 
    />
  );
};
export const Ef2 = ({ isDarkMode }) => {
  return Emoji({isDarkMode,c:10,e:['❄️', '🎄']})
};
export const Ef3 = ({ isDarkMode }) => {
  return Emoji({isDarkMode,c:10,e:['❄️']})
};
export const Ef4 = ({ isDarkMode }) => {
  return Emoji({isDarkMode,c:10,e:['💖','💘']})
};
export const Ef5 = ({ isDarkMode }) => {
  return Emoji({isDarkMode,c:10,e:['🎇','🎉','🎊','✨']})
};

export const Ef8 = ({ isDarkMode }) => {
  return Emoji({isDarkMode,c:4,e:['❄️']})
};
export const Ef6 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let fireworks = [];
    let particles = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // අහඹු වර්ණ ලබා ගැනීමට
    const randomColor = () => {
      const colors = [
        '#ff0043', '#14fc56', '#1e7fff', '#e60aff', '#ffbf36', '#ffffff'
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    };

    // උඩට යන අහස්කූර (Rocket)
    class Firework {
      constructor(sx, sy, tx, ty) {
        this.x = sx;
        this.y = sy;
        this.sx = sx; // පටන් ගන්න තැන (Start x)
        this.sy = sy; // පටන් ගන්න තැන (Start y)
        this.tx = tx; // පුපුරන තැන (Target x)
        this.ty = ty; // පුපුරන තැන (Target y)
        this.distanceToTarget = Math.sqrt(Math.pow(tx - sx, 2) + Math.pow(ty - sy, 2));
        this.distanceTraveled = 0;
        this.coordinates = [];
        this.coordinateCount = 3; // නැට්ටේ දිග
        
        // නැට්ට සඳහා මුල් ඛණ්ඩාංක සකසන්න
        while (this.coordinateCount--) {
          this.coordinates.push([this.x, this.y]);
        }
        
        this.angle = Math.atan2(ty - sy, tx - sx);
        this.speed = 2;
        this.acceleration = 1.05;
        this.brightness = Math.random() * 50 + 50;
        this.targetRadius = 1;
        this.color = randomColor();
      }

      update(index) {
        // අන්තිම ඛණ්ඩාංකය ඉවත් කරන්න
        this.coordinates.pop();
        // වත්මන් ඛණ්ඩාංකය මුලට එකතු කරන්න
        this.coordinates.unshift([this.x, this.y]);

        // වේගය වැඩි කරන්න
        this.speed *= this.acceleration;

        const vx = Math.cos(this.angle) * this.speed;
        const vy = Math.sin(this.angle) * this.speed;
        
        // කොච්චර දුර ගියාද බලන්න
        this.distanceTraveled = Math.sqrt(Math.pow(this.sx - this.x, 2) + Math.pow(this.sy - this.y, 2));

        // ඉලක්කයට ආවා නම් පුපුරන්න
        if (this.distanceTraveled >= this.distanceToTarget) {
          createParticles(this.tx, this.ty, this.color);
          fireworks.splice(index, 1); // අහස්කූර ලැයිස්තුවෙන් අයින් කරන්න
        } else {
          this.x += vx;
          this.y += vy;
        }
      }

      draw() {
        ctx.beginPath();
        ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
        ctx.lineTo(this.x, this.y);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // පුපුරා යන කෑලි (Explosion Particles)
    class Particle {
      constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.coordinates = [];
        this.coordinateCount = 5;
        
        while (this.coordinateCount--) {
          this.coordinates.push([this.x, this.y]);
        }
        
        // අහඹු දිශාවකට විසි වෙන්න
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 10 + 1;
        this.friction = 0.95; // වේගය අඩුවීම
        this.gravity = 1; // පහළට වැටීම
        this.hue = Math.random() * 20 + 50;
        this.brightness = Math.random() * 50 + 50;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.015; // මැකී යන වේගය
        this.color = color;
      }

      update(index) {
        this.coordinates.pop();
        this.coordinates.unshift([this.x, this.y]);
        
        this.speed *= this.friction;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        
        this.alpha -= this.decay;

        if (this.alpha <= this.decay) {
          particles.splice(index, 1);
        }
      }

      draw() {
        ctx.beginPath();
        ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
        ctx.lineTo(this.x, this.y);
        
        // පාට සහ විනිවිද පෙනෙන ගතිය
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.lineWidth = Math.random() * 2; // අහඹු ඝනකම
        ctx.stroke();
        ctx.globalAlpha = 1; // නැවත සාමාන්‍ය තත්ත්වයට
      }
    }

    const createParticles = (x, y, color) => {
      let particleCount = 30; // එක පිපිරීමකට කෑලි කීයක්ද
      while (particleCount--) {
        particles.push(new Particle(x, y, color));
      }
    };

    let limiterTotal = 20; // අහස්කූරු යවන වේගය පාලනය කරන්න
    let limiterTick = 0;

    const animate = () => {
      // පසුබිම මකන්න (ටිකක් ඉතිරි කර Trails පෙන්වන්න පුළුවන්, ඒත් Transparent නිසා සම්පූර්ණයෙන්ම මකමු)
      // ctx.globalCompositeOperation = 'destination-out';
      // ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      // ctx.fillRect(0, 0, canvas.width, canvas.height);
      // ctx.globalCompositeOperation = 'lighter';
      
      // Transparent background එකක් ඕන නිසා clearRect පාවිච්චි කරමු.
      // Trails පෙන්වන්න අපි manually coordinates අඳිනවා.
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // අහස්කූරු සහ කෑලි යාවත්කාලීන කරන්න
      let i = fireworks.length;
      while (i--) {
        fireworks[i].draw();
        fireworks[i].update(i);
      }

      let j = particles.length;
      while (j--) {
        particles[j].draw();
        particles[j].update(j);
      }

      // අලුත් අහස්කූරක් යවන්න
      if (limiterTick >= limiterTotal) {
        // තිරයේ පහළ මැද හරියෙන් හෝ අහඹු තැනකින් පටන් ගන්න
        const startX = canvas.width / 2 + (Math.random() - 0.5) * (canvas.width / 2);
        const startY = canvas.height;
        const targetX = Math.random() * canvas.width;
        const targetY = Math.random() * (canvas.height / 2); // තිරයේ උඩ භාගයේ පුපුරන්න
        
        fireworks.push(new Firework(startX, startY, targetX, targetY));
        limiterTick = 0;
      } else {
        limiterTick++;
      }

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
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 500 }} 
    />
  );
};
export const Ef7 = ({ isDarkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let lanterns = []; // කූඩු ගබඩා කිරීමට

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // පොසොන් කූඩු (Lantern) පන්තිය
    class Lantern {
      constructor() {
        this.init(true); // මුලින්ම තිරය පුරාම තියෙන්න ඕනේ
      }

      init(startRandom = false) {
        this.x = Math.random() * canvas.width;
        // මුලින්ම පටන් ගන්නකොට තිරය පුරාම, නැත්නම් පහළින් පටන් ගන්න
        this.y = startRandom ? Math.random() * canvas.height : canvas.height + 150;
        
        // ප්‍රමාණය: පොඩි කූඩු
        this.size = Math.random() * 2 + 6; 
        
        // වේගය: හෙමින් උඩට යන්න
        this.speed = Math.random() * 0.5 + 0.3; 
        
        // හුළඟට වැනෙන ගතිය
        this.swaySpeed = Math.random() * 0.02 + 0.01; 
        this.swayOffset = Math.random() * Math.PI * 2; 
        
        // වර්ණ: කහ, සුදු, තැඹිලි, ලා කොළ
        const colors = ['#fff700', '#ffffff', '#ffaa00', '#00ffaa', '#00ccff'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(time) {
        this.y -= this.speed; // උඩට යවන්න
        this.x += Math.sin(time * this.swaySpeed + this.swayOffset) * 0.5; // පැද්දෙන්න

        // තිරයෙන් උඩට ගියාම නැවත පහළින් පටන් ගන්න
        if (this.y < -150) {
          this.init(false);
        }
      }

      draw(time) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Glow Effect (ආලෝකය විහිදෙන ගතිය)
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color + '33'; // 20% විනිවිද පෙනෙන වර්ණයක් පිරවීමට
        ctx.lineWidth = 1.5;

        // --- අටපට්ටම් කූඩුවේ හැඩය ඇඳීම ---
        const s = this.size;
        ctx.beginPath();
        ctx.moveTo(s * 0.4, -s);
        ctx.lineTo(s * 0.9, -s * 0.4);
        ctx.lineTo(s * 0.9, s * 0.4);
        ctx.lineTo(s * 0.4, s);
        ctx.lineTo(-s * 0.4, s);
        ctx.lineTo(-s * 0.9, s * 0.4);
        ctx.lineTo(-s * 0.9, -s * 0.4);
        ctx.lineTo(-s * 0.4, -s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // ඇතුලේ ඉරි (රාමුව)
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(0, s);
        ctx.moveTo(-s * 0.9, 0);
        ctx.lineTo(s * 0.9, 0);
        ctx.stroke();

        // --- රැලි (Tails/Streamers) ඇඳීම ---
        ctx.shadowBlur = 0; // රැලි වලට ලොකු glow එකක් එපා
        ctx.lineWidth = 0.8;
        
        // රැලි 5ක් පමණ
        for(let i = -2; i <= 2; i++) {
            ctx.beginPath();
            const startX = i * (s / 2.5);
            ctx.moveTo(startX, s);
            
            // රැලි හුළඟට වැනෙන විදිහ
            const tailLen = s * 4;
            const wave = Math.sin(time * 0.05 + this.y * 0.02 + i) * (s * 0.5);
            
            ctx.quadraticCurveTo(startX + wave, s + tailLen / 2, startX, s + tailLen);
            ctx.stroke();
        }

        ctx.restore();
      }
    }

    const initLanterns = () => {
      lanterns = [];
      // කූඩු 12ක් පමණ (තිරය පුරා විසිරී යාමට)
      for (let i = 0; i < 7; i++) {
        lanterns.push(new Lantern());
      }
    };

    let time = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height); // පසුබිම මකන්න
      
      time++;
      lanterns.forEach(lantern => {
        lantern.update(time);
        lantern.draw(time);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    initLanterns();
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
      style={{ zIndex: 50 }} 
    />
  );
};