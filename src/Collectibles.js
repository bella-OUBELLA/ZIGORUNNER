export class CollectibleManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.collectibles = [];
        this.spawnTimer = 0;
        this.spawnInterval = 1000; // ms
        
        this.types = [
            { name: 'Lead', color: '#00ffaa', value: 10, shape: 'circle' },
            { name: 'Sale', color: '#ffea00', value: 50, shape: 'square' },
            { name: 'Growth', color: '#00b8ff', value: 100, shape: 'diamond' }
        ];
    }

    update(deltaTime, gameSpeed) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer > this.spawnInterval) {
            this.spawnCollectible();
            // Randomize spawn interval slightly
            this.spawnTimer = 0;
            this.spawnInterval = 800 + Math.random() * 1000;
        }

        // Update positions
        this.collectibles.forEach(col => {
            col.x -= gameSpeed * (deltaTime / 16);
            
            // Add a slight bobbing effect
            col.bob += deltaTime * 0.005;
            col.displayY = col.y + Math.sin(col.bob) * 10;
        });

        // Remove off-screen collectibles
        this.collectibles = this.collectibles.filter(col => col.x + col.width > 0);
    }

    spawnCollectible() {
        // Higher chance for Leads, lower for Growth
        let r = Math.random();
        let type;
        if (r < 0.6) type = this.types[0]; // Lead
        else if (r < 0.9) type = this.types[1]; // Sale
        else type = this.types[2]; // Growth

        let size = 30;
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
            ctx.save();
            ctx.shadowBlur = 10;
            ctx.shadowColor = col.type.color;
            ctx.fillStyle = col.type.color;
            
            if (col.type.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(col.x + col.width/2, col.displayY + col.height/2, col.width/2, 0, Math.PI * 2);
                ctx.fill();
            } else if (col.type.shape === 'square') {
                ctx.beginPath();
                ctx.roundRect(col.x, col.displayY, col.width, col.height, 4);
                ctx.fill();
            } else if (col.type.shape === 'diamond') {
                ctx.translate(col.x + col.width/2, col.displayY + col.height/2);
                ctx.rotate(Math.PI / 4);
                ctx.beginPath();
                ctx.rect(-col.width/2, -col.height/2, col.width, col.height);
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
