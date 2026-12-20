/* Pixel Grid Sky — Shared Animated Background Canvas
   Used across Sender, Receiver, and Cloud consoles. */
(function () {
  if (window.__SKYGUARD_BGSKY_INIT__) return;
  window.__SKYGUARD_BGSKY_INIT__ = true;

  const PIXEL_SIZE = 3;

  class SimplexNoise {
    constructor() {
      this.grad3 = [
        [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
        [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
        [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]
      ];
      this.p = [];
      for (let i = 0; i < 256; i++) this.p[i] = Math.floor(Math.random() * 256);
      this.perm = [];
      for (let i = 0; i < 512; i++) this.perm[i] = this.p[i & 255];
    }
    dot(g, x, y) { return g[0] * x + g[1] * y; }
    noise(xin, yin) {
      let n0, n1, n2;
      const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
      const s = (xin + yin) * F2;
      const i = Math.floor(xin + s);
      const j = Math.floor(yin + s);
      const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
      const t = (i + j) * G2;
      const X0 = i - t;
      const Y0 = j - t;
      const x0 = xin - X0;
      const y0 = yin - Y0;
      let i1, j1;
      if (x0 > y0) { i1 = 1; j1 = 0; } else { i1 = 0; j1 = 1; }
      const x1 = x0 - i1 + G2;
      const y1 = y0 - j1 + G2;
      const x2 = x0 - 1.0 + 2.0 * G2;
      const y2 = y0 - 1.0 + 2.0 * G2;
      const ii = i & 255;
      const jj = j & 255;
      const gi0 = this.perm[ii + this.perm[jj]] % 12;
      const gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12;
      const gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12;
      let t0 = 0.5 - x0 * x0 - y0 * y0;
      if (t0 < 0) n0 = 0.0;
      else { t0 *= t0; n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0); }
      let t1 = 0.5 - x1 * x1 - y1 * y1;
      if (t1 < 0) n1 = 0.0;
      else { t1 *= t1; n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1); }
      let t2 = 0.5 - x2 * x2 - y2 * y2;
      if (t2 < 0) n2 = 0.0;
      else { t2 *= t2; n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2); }
      return 70.0 * (n0 + n1 + n2);
    }
  }

  function startSkyBackground() {
    let container = document.getElementById('canvas-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'canvas-container';
      document.body.prepend(container);
    }
    container.setAttribute('aria-hidden', 'true');
    container.style.position = 'fixed';
    container.style.inset = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.zIndex = '0';
    container.style.pointerEvents = 'none';
    container.style.overflow = 'hidden';
    container.style.backgroundColor = '#6192DB';

    let canvas = document.getElementById('skyCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'skyCanvas';
      container.appendChild(canvas);
    }
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.imageRendering = 'pixelated';

    const ctx = canvas.getContext('2d', { alpha: false });
    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d');
    const simplex = new SimplexNoise();

    const camera = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      windX: 0
    };

    function updateCanvasDimensions() {
      const w = window.innerWidth;
      const h = window.innerHeight;

      canvas.width = w;
      canvas.height = h;

      offCanvas.width = Math.max(10, Math.ceil(w / PIXEL_SIZE));
      offCanvas.height = Math.max(10, Math.ceil(h / PIXEL_SIZE));

      ctx.imageSmoothingEnabled = false;
      offCtx.imageSmoothingEnabled = false;
    }

    window.addEventListener('resize', updateCanvasDimensions);

    function handlePointerMove(clientX, clientY) {
      const normX = (clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const normY = (clientY - window.innerHeight / 2) / (window.innerHeight / 2);

      camera.targetX = normX * 380;
      camera.targetY = normY * 240;
    }

    window.addEventListener('mousemove', (e) => handlePointerMove(e.clientX, e.clientY));
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    function renderPixelGridStyle(bufferCtx, vWidth, vHeight, camX, camY) {
      bufferCtx.fillStyle = '#6192DB';
      bufferCtx.fillRect(0, 0, vWidth, vHeight);

      const gridSize = 3;

      for (let y = 0; y < vHeight; y += gridSize) {
        for (let x = 0; x < vWidth; x += gridSize) {
          const worldX = (x + camX) * 0.012;
          const worldY = (y + camY) * 0.012;

          const noiseVal = simplex.noise(worldX, worldY) * 0.55
                         + simplex.noise(worldX * 2.2, worldY * 2.2) * 0.35
                         + simplex.noise(worldX * 4.5, worldY * 4.5) * 0.1;

          const intensity = (noiseVal + 1) * 0.5;

          if (intensity > 0.68) {
            bufferCtx.fillStyle = '#FFFFFF';
            bufferCtx.fillRect(x, y, gridSize, gridSize);
          } else if (intensity > 0.58) {
            bufferCtx.fillStyle = '#FFFFFF';
            bufferCtx.fillRect(x + 1, y, 1, 3);
            bufferCtx.fillRect(x, y + 1, 3, 1);
          } else if (intensity > 0.48) {
            bufferCtx.fillStyle = '#4278C4';
            bufferCtx.fillRect(x, y, 1.5, 1.5);
            bufferCtx.fillRect(x + 1.5, y + 1.5, 1.5, 1.5);
          } else if (intensity > 0.40) {
            bufferCtx.fillStyle = '#386DBB';
            bufferCtx.fillRect(x + 1, y + 1, 1, 1);
          }
        }
      }
    }

    function animate() {
      camera.windX += 0.25;

      const targetWithWindX = camera.targetX + camera.windX;
      const targetWithWindY = camera.targetY;

      camera.x += (targetWithWindX - camera.x) * 0.05;
      camera.y += (targetWithWindY - camera.y) * 0.05;

      const vWidth = offCanvas.width;
      const vHeight = offCanvas.height;

      renderPixelGridStyle(offCtx, vWidth, vHeight, camera.x / PIXEL_SIZE, camera.y / PIXEL_SIZE);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        offCanvas,
        0, 0, vWidth, vHeight,
        0, 0, canvas.width, canvas.height
      );

      requestAnimationFrame(animate);
    }

    updateCanvasDimensions();
    requestAnimationFrame(animate);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSkyBackground);
  } else {
    startSkyBackground();
  }
})();
