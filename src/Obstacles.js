import stormImgSrc from './assets/cloud.png';
import droneImgSrc from './assets/drone.png';
import planeImgSrc from './assets/plane.png';

export class ObstacleManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.obstacles = [];
        this.spawnTimer = 0;
        this.spawnInterval = 2500;
        this.maxObstacles = 3;

        // Preload images
        this.stormImg = new Image();
        this.stormImg.src = stormImgSrc;

        this.droneImg = new Image();
        this.droneImg.src = droneImgSrc;

        this.planeImg = new Image();
        this.planeImg.src = planeImgSrc;

        this.types = [
            { name: 'Storm', image: this.stormImg, w: 110, h: 80 },
            { name: 'Drone', image: this.droneImg, w: 90, h: 60, speedMod: 1.3 },
            { name: 'Plane', image: this.planeImg, w: 130, h: 65, speedMod: 1.5 }
        ];
    }

    update(deltaTime, gameSpeed) {
        this.spawnTimer += deltaTime;

        let currentInterval = Math.max(1200, this.spawnInterval - (gameSpeed * 15));

        if (this.spawnTimer > currentInterval && this.obstacles.length < this.maxObstacles) {
            this.spawnObstacle();
            this.spawnTimer = 0;
        }

        this.obstacles.forEach(obs => {
            let speedMod = obs.type.speedMod || 1;
            obs.x -= gameSpeed * speedMod * (deltaTime / 16);
        });

        this.obstacles = this.obstacles.filter(obs => obs.x + obs.width > -50);
    }

    spawnObstacle() {
        const type = this.types[Math.floor(Math.random() * this.types.length)];

        let width = type.w;
        let height = type.h;
        let y = 30 + Math.random() * (this.gameHeight - height - 80);

        this.obstacles.push({
            type: type,
            x: this.gameWidth + 50,
            y: y,
            width: width,
            height: height
        });
    }

    draw(ctx) {
        this.obstacles.forEach(obs => {
            const img = obs.type.image;
            if (img.complete && img.width > 0) {
                ctx.drawImage(img, obs.x, obs.y, obs.width, obs.height);
            } else {
                // Fallback colored rect
                ctx.fillStyle = '#ff003c';
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            }
        });
    }
}
