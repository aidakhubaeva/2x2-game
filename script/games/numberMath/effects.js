import { Application, Graphics, Text } from 'pixi.js';

class Effects {
  constructor() {
    this.app = new Application();
    this.ready = this.init();
  }

  async init() {
    await this.app.init({
      resizeTo: window,
      backgroundAlpha: 0,
      antialias: true
    });

    document.body.appendChild(this.app.canvas);
    this.app.canvas.style.position = 'fixed';
    this.app.canvas.style.left = '0';
    this.app.canvas.style.top = '0';
    this.app.canvas.style.pointerEvents = 'none';
    this.app.canvas.style.zIndex = '999';
  }

  async connect(cellA, cellB) {
    await this.ready;
    const rectA = cellA.getBoundingClientRect();
    const rectB = cellB.getBoundingClientRect();

    const startX = rectA.left + rectA.width / 2;
    const startY = rectA.top + rectA.height / 2;
    const endX = rectB.left + rectB.width / 2;
    const endY = rectB.top + rectB.height / 2;

    const glow = new Graphics();
    const line = new Graphics();
    const startDot = new Graphics();
    const endDot = new Graphics();

    this.app.stage.addChild(glow, line, startDot, endDot);
    return new Promise(resolve => {
      let progress = 0;
      let fade = 1;
      let finishing = false;
      const animate = ticker => {
        const delta = ticker.deltaTime;

        if(!finishing) progress = Math.min(progress + 0.045 * delta, 1);
        else fade = Math.max(fade - 0.09 * delta, 0);

        const eased = 1 - Math.pow(1 - progress, 3);
        const currentX = startX + (endX - startX) * eased;
        const currentY = startY + (endY - startY) * eased;

        glow.clear();
        line.clear();
        startDot.clear();
        endDot.clear();

        glow
            .moveTo(startX, startY)
            .lineTo(currentX, currentY)
            .stroke({
              width: 24,
              color: 0xd4f3ff,
              alpha: 0.06 * fade,
              cap: 'round'
          });

        glow
            .moveTo(startX, startY)
            .lineTo(currentX, currentY)
            .stroke({
              width: 14,
              color: 0xd4f3ff,
              alpha: 0.15 * fade,
              cap: 'round'
          });

        glow
            .moveTo(startX, startY)
            .lineTo(currentX, currentY)
            .stroke({
              width: 8,
              color: 0xd4f3ff,
              alpha: 0.3 * fade,
              cap: 'round'
          });

        line
            .moveTo(startX, startY)
            .lineTo(currentX, currentY)
            .stroke({
              width: 3,
              color: 0xffffff,
              alpha: 0.95 * fade,
              cap: 'round'
          });

        startDot.circle(startX, startY, 4)
                .fill({color: 0xffffff,
                       alpha: fade
          });

        endDot.circle(currentX, currentY, 5)
              .fill({color: 0xffffff,
                     alpha: fade
          });

        if(progress >= 1)finishing = true;

        if(finishing && fade <= 0) {
          this.app.ticker.remove(animate);
          glow.destroy();
          line.destroy();
          startDot.destroy();
          endDot.destroy();
          resolve();
        }
      };

      this.app.ticker.add(animate);
    });
  }

  async explode(cell) {
    await this.ready;
    const rect = cell.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const value = cell.textContent;
    const styles = getComputedStyle(cell);

    const number = new Text({
      text: value,
      style: {
        fontFamily: styles.fontFamily,
        fontSize: parseFloat(styles.fontSize),
        fontWeight: styles.fontWeight,
        fill: styles.color
      }
    });

    number.anchor.set(0.5);
    number.x = x;
    number.y = y;

    this.app.stage.addChild(number);

    cell.style.color = 'transparent';

    const particles = [];

    // Мягкая светящаяся вспышка
    const flash = new Graphics()
      .circle(0, 0, 12)
      .fill({ color: 0xffffff, alpha: 0.35 });

    flash.x = x;
    flash.y = y;
    flash.alpha = 0;
    flash.scale.set(0.3);

    this.app.stage.addChild(flash);

    return new Promise(resolve => {
      let frame = 0;
      let burstCreated = false;

      const createBurst = () => {
        for (let i = 0; i < 28; i++) {
          const size = Math.random() * 2.5 + 1;

          const particle = new Graphics()
            .circle(0, 0, size)
            .fill({
              color: 0xffffff,
              alpha: Math.random() * 0.4 + 0.6
            });

          particle.x = x + (Math.random() - 0.5) * 8;
          particle.y = y + (Math.random() - 0.5) * 8;

          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 2.5 + 1.5;

          particle.vx = Math.cos(angle) * speed;
          particle.vy = Math.sin(angle) * speed;

          this.app.stage.addChild(particle);
          particles.push(particle);
        }
      };

      const animate = () => {
        frame++;

        // Число плавно раздувается
        if (frame <= 10) {
          const progress = frame / 10;
          const scale = 1 + 0.35 * Math.sin(progress * Math.PI / 2);

          number.scale.set(scale);
        }

        // Момент хлопка
        if (frame === 11) {
          createBurst();
          burstCreated = true;

          flash.alpha = 0.7;
          flash.scale.set(0.5);
        }

        // Мягкое исчезновение числа
        if (frame > 11) {
          number.scale.x *= 0.93;
          number.scale.y *= 0.93;
          number.alpha = Math.max(0, number.alpha - 0.075);
        }

        // Плавное расширение и угасание вспышки
        if (burstCreated) {
          flash.scale.x += 0.12;
          flash.scale.y += 0.12;
          flash.alpha *= 0.84;

          particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            particle.vx *= 0.96;
            particle.vy *= 0.96;

            particle.alpha *= 0.95;
            particle.scale.set(particle.scale.x * 0.985);
          });
        }

        if (frame >= 45) {
          this.app.ticker.remove(animate);

          number.destroy();
          flash.destroy();

          particles.forEach(particle => {
            particle.destroy();
          });

          cell.style.color = '';

          resolve();
        }
      };

      this.app.ticker.add(animate);
    });
  }

}

export const effects = new Effects();