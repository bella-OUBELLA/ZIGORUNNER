import { Player } from './Player.js';
import { ObstacleManager } from './Obstacles.js';
import { CollectibleManager } from './Collectibles.js';
import { Background } from './Background.js';

export class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.background = new Background(this.width, this.height);
        this.player = new Player(this.width, this.height);
        this.obstacleManager = new ObstacleManager(this.width, this.height);
        this.collectibleManager = new CollectibleManager(this.width, this.height);
        
        this.score = 0;
        this.baseSpeed = 5;
        this.gameSpeed = this.baseSpeed;
        
        this.isRunning = true;
        this.isGameOver = false;
        
        this.onGameOver = null;
        this.onCollect = null;

        // Speed scaling
        this._speedScaleFactor = 0.01;
        this._scoreScaleFactor = 0.01;

        // Speed boost state
        this.boostActive = false;
        this.boostTimer = 0;
        this.boostDuration = 3000; // 3 seconds of boost
        this.boostMultiplier = 1.8;
    }

    activateBoost() {
        this.boostActive = true;
        this.boostTimer = this.boostDuration;
    }

    update(deltaTime) {
        if (!this.isRunning) return;

        // Cap deltaTime to prevent huge jumps if tab loses focus
        if (deltaTime > 100) deltaTime = 16;

        // Handle boost timer
        if (this.boostActive) {
            this.boostTimer -= deltaTime;
            if (this.boostTimer <= 0) {
                this.boostActive = false;
                this.boostTimer = 0;
            }
        }

        // Increase game speed over time
        let naturalSpeed = this.baseSpeed + (this.score * this._speedScaleFactor);
        this.gameSpeed = this.boostActive ? naturalSpeed * this.boostMultiplier : naturalSpeed;

        // Passive score increase (boosted when speed boost is active)
        let scoreMultiplier = this.boostActive ? 2 : 1;
        this.score += deltaTime * this._scoreScaleFactor * (this.gameSpeed / this.baseSpeed) * scoreMultiplier;

        this.background.update(deltaTime, this.gameSpeed);
        this.player.update(deltaTime);
        this.obstacleManager.update(deltaTime, this.gameSpeed);
        this.collectibleManager.update(deltaTime, this.gameSpeed);

        // Bird dies if it hits the ground
        if (this.player.hitBottom) {
            this.gameOver();
            return;
        }

        this.checkCollisions();
    }

    checkCollisions() {
        // Use the smaller hitbox from the player
        const pRect = this.player.getHitbox();

        // Collectibles collision
        const collectibles = this.collectibleManager.collectibles;
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const col = collectibles[i];
            if (this.rectIntersect(pRect, col.x, col.displayY, col.width, col.height)) {
                if (col.type.effect === 'score') {
                    this.score += col.type.value;
                } else if (col.type.effect === 'speed') {
                    this.activateBoost();
                }
                if (this.onCollect) this.onCollect();
                collectibles.splice(i, 1);
            }
        }

        // Obstacles collision
        const obstacles = this.obstacleManager.obstacles;
        for (let i = 0, len = obstacles.length; i < len; i++) {
            const obs = obstacles[i];
            if (this.rectIntersect(pRect, obs.x, obs.y, obs.width, obs.height)) {
                this.gameOver();
                return;
            }
        }
    }

    rectIntersect(r1, x2, y2, w2, h2) {
        return !(x2 > r1.x + r1.w || 
                 x2 + w2 < r1.x || 
                 y2 > r1.y + r1.h ||
                 y2 + h2 < r1.y);
    }

    gameOver() {
        this.isRunning = false;
        this.isGameOver = true;
        if (this.onGameOver) {
            this.onGameOver(this.score);
        }
    }

    draw(ctx) {
        // Layer 1 + 2: Sky and Buildings
        this.background.draw(ctx);

        // Layer 3: Foreground entities
        this.collectibleManager.draw(ctx);
        this.obstacleManager.draw(ctx);
        this.player.draw(ctx);

        // Draw boost indicator if active
        if (this.boostActive) {
            ctx.save();
            ctx.fillStyle = 'rgba(0, 184, 255, 0.15)';
            ctx.fillRect(0, 0, this.width, this.height);

            // Boost bar at top
            let barWidth = (this.boostTimer / this.boostDuration) * this.width;
            ctx.fillStyle = '#00b8ff';
            ctx.fillRect(0, 0, barWidth, 4);
            ctx.restore();
        }
    }
}
