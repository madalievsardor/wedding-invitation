const canvas = document.getElementById('scratchCanvas');
const ctx = canvas.getContext('2d');
let isDrawing = false;
let isRevealed = false;

function initCanvas() {
    const container = canvas.parentElement;
    const size = container.offsetWidth;
    canvas.width = size;
    canvas.height = size;

    // Draw heart shape as scratch overlay
    drawGoldenHeart(size);
}

function drawGoldenHeart(size) {
    const centerX = size / 2;
    const centerY = size / 2;

    // Fill circle background
    ctx.beginPath();
    ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#f5f0e8';
    ctx.fill();

    // Draw golden heart
    const heartSize = size * 0.42;
    const topY = centerY;

    // Golden gradient
    const gradient = ctx.createLinearGradient(
        centerX - heartSize, topY - heartSize,
        centerX + heartSize, topY + heartSize
    );
    gradient.addColorStop(0, '#f0d060');
    gradient.addColorStop(0.3, '#e8c840');
    gradient.addColorStop(0.5, '#d4af37');
    gradient.addColorStop(0.7, '#c9a030');
    gradient.addColorStop(1, '#b8922a');

    ctx.beginPath();
    drawHeart(ctx, centerX, topY, heartSize);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Add subtle diagonal lines for texture
    ctx.save();
    ctx.beginPath();
    drawHeart(ctx, centerX, topY, heartSize);
    ctx.clip();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = -size; i < size * 2; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, topY - heartSize);
        ctx.lineTo(i + size, topY + heartSize * 2);
        ctx.stroke();
    }
    ctx.restore();
}

function drawHeart(ctx, cx, cy, size) {
    // Parametric heart equation - mathematically perfect
    const scale = size * 0.058;
    const steps = 200;

    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

        const px = cx + x * scale;
        const py = cy + y * scale - size * 0.05;

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }
    ctx.closePath();
}

function scratch(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    checkRevealPercentage();
}

function checkRevealPercentage() {
    if (isRevealed) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;
    let total = 0;

    for (let i = 3; i < pixels.length; i += 16) {
        total++;
        if (pixels[i] === 0) transparent++;
    }

    const percent = (transparent / total) * 100;

    if (percent > 50) {
        isRevealed = true;
        // Fade out canvas
        canvas.style.transition = 'opacity 0.8s ease';
        canvas.style.opacity = '0';
        setTimeout(() => {
            canvas.style.display = 'none';
        }, 800);
    }
}

function getPosition(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if (e.touches) {
        return {
            x: (e.touches[0].clientX - rect.left) * scaleX,
            y: (e.touches[0].clientY - rect.top) * scaleY
        };
    }
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// Mouse events
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const pos = getPosition(e);
    scratch(pos.x, pos.y);
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const pos = getPosition(e);
    scratch(pos.x, pos.y);
});

canvas.addEventListener('mouseup', () => isDrawing = false);
canvas.addEventListener('mouseleave', () => isDrawing = false);

// Touch events
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDrawing = true;
    const pos = getPosition(e);
    scratch(pos.x, pos.y);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const pos = getPosition(e);
    scratch(pos.x, pos.y);
});

canvas.addEventListener('touchend', () => isDrawing = false);

// Init
window.addEventListener('load', initCanvas);
window.addEventListener('resize', () => {
    if (!isRevealed) initCanvas();
});
