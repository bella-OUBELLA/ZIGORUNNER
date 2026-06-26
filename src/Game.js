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

        // Cache for speed scaling
        this._speedScaleFactor = 0.01;
        this._scoreScaleFactor = 0.01;
    }

    update(deltaTime) {
        if (!this.isRunning) return;

        // Cap deltaTime to prevent huge jumps if tab loses focus
        if (deltaTime > 100) deltaTime = 16;

        // Increase game speed over time
        this.gameSpeed = this.baseSpeed + (this.score * this._speedScaleFactor);
        // Passive score increase
        this.score += deltaTime * this._scoreScaleFactor * (this.gameSpeed / this.baseSpeed);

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
                this.score += col.type.value;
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

    // Inlined AABB check — avoids object allocation per frame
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
    }
}
