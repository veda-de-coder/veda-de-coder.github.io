document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // NEON COPPER FLUX ANIMATION
    const canvas = document.getElementById('bg-animation');
    const ctx = canvas.getContext('2d');

    let width, height;

    // Configuration for WOW Factor
    const gridSize = 35;
    const pipeSpeed = 5;  // High speed
    const maxPipes = 20;  // More chaos
    const gridFade = 0.08; // Trails disappear moderately fast but leave a glow illusion

    // Palette: Molten Copper & Neon Purple
    const colors = [
        { c: '#FF8C00', glow: '#FF4500' }, // Dark Orange / Red-Orange glow
        { c: '#FFD700', glow: '#FFA500' }, // Gold / Orange glow
        { c: '#bf00ff', glow: '#d500f9' }, // Deep Purple / Neon Purple glow
        { c: '#00FFFF', glow: '#00BFFF' }, // Cyan / Deep Sky glow (contrast accent)
        { c: '#FF00FF', glow: '#FF1493' }  // Magenta / Deep Pink glow
    ];

    let pipes = [];
    let grid = [];
    let cols, rows;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        // Adjust for HiDPI displays? No, keeps it retro/pixelated if we don't.
        cols = Math.ceil(width / gridSize);
        rows = Math.ceil(height / gridSize);
        initGrid();
    }

    function initGrid() {
        grid = new Array(cols).fill(0).map(() => new Array(rows).fill(false));
    }

    class Pipe {
        constructor() {
            this.reset();
        }

        reset() {
            // Aggressive Edge Spawning
            const edge = Math.floor(Math.random() * 4);
            if (edge === 0) { this.x = Math.floor(Math.random() * cols); this.y = 0; this.dir = 2; }
            else if (edge === 1) { this.x = cols - 1; this.y = Math.floor(Math.random() * rows); this.dir = 3; }
            else if (edge === 2) { this.x = Math.floor(Math.random() * cols); this.y = rows - 1; this.dir = 0; }
            else { this.x = 0; this.y = Math.floor(Math.random() * rows); this.dir = 1; }

            const colorSet = colors[Math.floor(Math.random() * colors.length)];
            this.color = colorSet.c;
            this.glowColor = colorSet.glow;

            this.history = [];
            this.maxLength = 40 + Math.random() * 100;
            this.dead = false;
            this.width = 3 + Math.random() * 5; // Variation in thickness

            // Energy Pulse state
            this.pulseFn = Math.random() * 100;
        }

        update() {
            if (this.dead) return;

            if (this.x >= 0 && this.x < cols && this.y >= 0 && this.y < rows) {
                grid[this.x][this.y] = true;
            }

            this.history.push({ x: this.x, y: this.y });

            if (this.history.length > this.maxLength) this.dead = true;

            // Simple movement logic
            let nextX = this.x;
            let nextY = this.y;

            // Erratic turns for "Flux" feel
            if (Math.random() < 0.25) {
                const turn = Math.random() < 0.5 ? 1 : 3;
                this.dir = (this.dir + turn) % 4;
            }

            switch (this.dir) {
                case 0: nextY--; break;
                case 1: nextX++; break;
                case 2: nextY++; break;
                case 3: nextX--; break;
            }

            if (nextX < 0 || nextX >= cols || nextY < 0 || nextY >= rows || grid[nextX][nextY]) {
                this.dead = true;
            } else {
                this.x = nextX;
                this.y = nextY;
            }
        }

        draw() {
            if (this.history.length < 2) return;

            const last = this.history[this.history.length - 1];
            const prev = this.history[this.history.length - 2];

            if (last && prev) {
                const px1 = prev.x * gridSize + gridSize / 2;
                const py1 = prev.y * gridSize + gridSize / 2;
                const px2 = last.x * gridSize + gridSize / 2;
                const py2 = last.y * gridSize + gridSize / 2;

                ctx.beginPath();
                ctx.strokeStyle = this.color;
                ctx.lineWidth = this.width;
                ctx.lineCap = 'round';

                // CRITICAL: Neon Glow Effect
                ctx.shadowBlur = 15;
                ctx.shadowColor = this.glowColor;

                ctx.moveTo(px1, py1);
                ctx.lineTo(px2, py2);
                ctx.stroke();

                // Draw "Energy Head" - super bright tip
                ctx.shadowBlur = 25;
                ctx.fillStyle = '#FFFFFF';
                if (Math.random() > 0.5) ctx.fillRect(px2 - 2, py2 - 2, 4, 4);

                // Reset shadow for performance? No, let's keep it heavy for the WOW factor.
                // But we must reset color
                ctx.shadowBlur = 0;
            }
        }
    }

    function init() {
        pipes = [];
        for (let i = 0; i < maxPipes; i++) pipes.push(new Pipe());
    }

    function animate() {
        // Dark fade to keep trails glowing
        ctx.fillStyle = 'rgba(10, 5, 20, 0.1)';
        ctx.fillRect(0, 0, width, height);

        // Constant spawning of new pipes for high energy
        if (pipes.filter(p => !p.dead).length < maxPipes) {
            pipes.push(new Pipe());
        }

        pipes = pipes.filter(p => !p.dead || Math.random() > 0.2); // Clean dead pipes fast to make room

        pipes.forEach(p => {
            for (let i = 0; i < pipeSpeed; i++) {
                p.update();
                p.draw();
            }
        });

        if (Math.random() < 0.01) initGrid();

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => {
        resize();
        init();
    });

    resize();
    init();
    animate();
});
