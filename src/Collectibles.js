import moneyImgSrc from './assets/money.png';
import boostImgSrc from './assets/boost.png';

export class CollectibleManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.collectibles = [];
        this.spawnTimer = 0;
        this.spawnInterval = 1000;

        // Preload images
        this.moneyImg = new Image();
        this.moneyImg.src = moneyImgSrc;

        this.boostImg = new Image();
        this.boostImg.src = boostImgSrc;

        this.types = [
            { name: 'Money', image: this.moneyImg, value: 50, effect: 'score', size: 45 },
            { name: 'Boost', image: this.boostImg, value: 0, effect: 'speed', size: 50 }
        ];
    }

    update(deltaTime, gameSpeed) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer > this.spawnInterval) {
            this.spawnCollectible();
            this.spawnTimer = 0;
            this.spawnInterval = 800 + Math.random() * 1000;
        }

        this.collectibles.forEach(col => {
            col.x -= gameSpeed * (deltaTime / 16);

            // Bobbing effect
            col.bob += deltaTime * 0.005;
            col.displayY = col.y + Math.sin(col.bob) * 8;
        });

        this.collectibles = this.collectibles.filter(col => col.x + col.width > 0);
    }

    spawnCollectible() {
        // 70% money, 30% boost
        let r = Math.random();
        let type = r < 0.7 ? this.types[0] : this.types[1];

        let size = type.size;
        let y = 50 + Math.random() * (this.gameHeight - 100);

        this.collectibles.push({
            type: type,
            x: this.gameWidth,
            y: y,
            displayY: y,
            width: size,
            height: size,
            bob: Math.random() * Math.PI * 2
        });
    }

    draw(ctx) {
        this.collectibles.forEach(col => {
            const img = col.type.image;
            if (img.complete && img.width > 0) {
                ctx.drawImage(img, col.x, col.displayY, col.width, col.height);
            } else {
                // Fallback
                ctx.fillStyle = col.type.effect === 'score' ? '#e8b800' : '#00b8ff';
                ctx.beginPath();
                ctx.arc(col.x + col.width / 2, col.displayY + col.height / 2, col.width / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }
}
