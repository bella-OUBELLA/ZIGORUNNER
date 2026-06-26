export class ObstacleManager {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.obstacles = [];
        this.spawnTimer = 0;
        this.spawnInterval = 2500; // ms — slower spawning
        this.maxObstacles = 3; // Only 3 on screen at a time
        
        this.types = [
            { name: 'Storm', color: '#b100ff', shape: 'circle' },
            { name: 'Drone', color: '#ff003c', shape: 'triangle' },
            { name: 'Building', color: '#334155', shape: 'building' }
        ];
    }

    update(deltaTime, gameSpeed) {
        this.spawnTimer += deltaTime;
        
        // Spawn logic: only spawn if under max, interval decreases slightly with speed
        let currentInterval = Math.max(1200, this.spawnInterval - (gameSpeed * 15));

        if (this.spawnTimer > currentInterval && this.obstacles.length < this.maxObstacles) {
            this.spawnObstacle();
            this.spawnTimer = 0;
        }

        // Update positions
        this.obstacles.forEach(obs => {
            let speedMod = obs.type.name === 'Drone' ? 1.3 : 1; 
            obs.x -= gameSpeed * speedMod * (deltaTime / 16);
        });

        // Remove off-screen obstacles
        this.obstacles = this.obstacles.filter(obs => obs.x + obs.width > 0);
    }

    spawnObstacle() {
        const type = this.types[Math.floor(Math.random() * this.types.length)];
        
        let width, height, y;

        if (type.shape === 'building') {
            // Building: tall rectangle rising from the bottom
            width = 60 + Math.random() * 40;
            height = 150 + Math.random() * 200;
            y = this.gameHeight - height; // Anchored to bottom
        } else if (type.shape === 'circle') {
            let size = 50 + Math.random() * 30;
            width = size;
            height = size;
            y = 30 + Math.random() * (this.gameHeight - height - 80);
        } else {
            // Drone triangle
            width = 40 + Math.random() * 30;
            height = 40 + Math.random() * 30;
            y = 30 + Math.random() * (this.gameHeight - height - 80);
        }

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
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = obs.type.color;
            ctx.fillStyle = obs.type.color;
            
            if (obs.type.shape === 'building') {
                // Building: solid rectangle with window details
                ctx.shadowBlur = 8;
                ctx.fillStyle = obs.type.color;
                ctx.beginPath();
                ctx.roundRect(obs.x, obs.y, obs.width, obs.height, [8, 8, 0, 0]);
                ctx.fill();
                
                // Draw windows
                ctx.fillStyle = 'rgba(255, 220, 100, 0.6)';
                let windowW = 8;
                let windowH = 10;
                let cols = Math.floor((obs.width - 16) / 16);
                let rows = Math.floor((obs.height - 20) / 24);
                for (let r = 0; r < rows; r++) {
                    for (let c = 0; c < cols; c++) {
                        ctx.fillRect(
                            obs.x + 8 + c * 16,
                            obs.y + 10 + r * 24,
                            windowW,
                            windowH
                        );
                    }
                }
            } else if (obs.type.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(obs.x + obs.width/2, obs.y + obs.width/2, obs.width/2, 0, Math.PI * 2);
                ctx.fill();
            } else if (obs.type.shape === 'triangle') {
                ctx.beginPath();
                ctx.moveTo(obs.x, obs.y + obs.height/2);
                ctx.lineTo(obs.x + obs.width, obs.y);
                ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        });
    }
}
