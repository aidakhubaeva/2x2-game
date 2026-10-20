import { Application, Graphics } from 'pixi.js';

export const effects = {
  scoreUp(element, points) {
    element.textContent = `+${points}`;

    element.animate([
      { opacity: 0, transform: 'scale(0.5)' },
      { opacity: 1, transform: 'scale(1.8)', offset: 0.25 },
      { opacity: 1, transform: 'scale(1)', offset: 0.7 },
      { opacity: 0, transform: 'scale(0.8)' }
    ], {
      duration: 1200,
      easing: 'ease-out'
    });
  },

  async celebrate(element) {
    const app = new Application();
    await app.init({
      resizeTo: window,
      backgroundAlpha: 0,
      antialias: true
    });

    app.canvas.style.position = 'fixed';
    app.canvas.style.inset = '0';
    app.canvas.style.pointerEvents = 'none';
    app.canvas.style.zIndex = '3000';

    document.body.appendChild(app.canvas);
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const colors = [
      0x22bfff,
      0xff3535,
      0x22d45b,
      0xd000ff,
      0xffd000
    ];

    const particles = [];

    for(let i = 0; i < 70; i++) {
      const particle = new Graphics();
      const size = Math.random() * 3 + 2;
      const color = colors[Math.floor(Math.random() * colors.length)];
      particle.circle(0, 0, size);
      particle.fill(color);
      particle.x = x;
      particle.y = y;
      app.stage.addChild(particle);
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 3;
      particles.push({
        particle,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed
      });
    }

    let frame = 0;
    app.ticker.add(() => {
      frame++;
      particles.forEach(item => {
        item.vy += 0.08;
        item.particle.x += item.vx;
        item.particle.y += item.vy;
        item.particle.alpha -= 0.016;
      });

      if(frame >= 70) {
        app.destroy(true);
      }
    });
  }
};