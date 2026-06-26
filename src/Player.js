import zigoImageSrc from './assets/zigo.png';

export class Player {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.width = 80;
        this.height = 80;
        this.x = 150;
        this.y = gameHeight / 2 - this.height / 2;
        this.vy = 0;
        this.gravity = 0.15;
        this.lift = -4;
        this.isFlying = false;
        this.hitBottom = false;
        
        // Sprite setup
        this.image = new Image();
        this.image.src = zigoImageSrc;
        this.imageLoaded = false;
        
        // Cache sprite frame dimensions once loaded
        this.sourceWidth = 0;
        this.sourceHeight = 0;
        this.renderWidth = 80;
        this.renderHeight = 80;
        
        this.image.onload = () => {
            this.imageLoaded = true;
            this.sourceWidth = this.image.width / 2;
            this.sourceHeight = this.image.height / 4;
            this.renderHeight = 80;
            this.renderWidth = this.renderHeight * (this.sourceWidth / this.sourceHeight);
            this.width = this.renderWidth;
            this.height = this.renderHeight;
        };
        
        // Animation
        this.frameX = 0;
        this.maxFrame = 3;
        this.fps = 20;
        this.frameTimer = 0;
        this.frameInterval = 1000 / this.fps;

        // Hitbox inset — shrinks the collision rect relative to the visual sprite
        // 30% inset from each side
        this.hitboxInset = 0.30;
    }

    // Returns the smaller collision rect for obstacle/collectible checks
    getHitbox() {
        let insetX = this.width * this.hitboxInset;
        let insetY = this.height * this.hitboxInset;
        return {
            x: this.x + insetX,
            y: this.y + insetY,
            w: this.width - insetX * 2,
            h: this.height - insetY * 2
        };
    }

    flyUp() {
        this.isFlying = true;
    }

    stopFlying() {
        this.isFlying = false;
    }

    update(deltaTime) {
        if (this.isFlying) {
            this.vy += this.lift * (deltaTime / 100);
            if (this.vy < -4) this.vy = -4;
        } else {
            this.vy += this.gravity * (deltaTime / 16);
            if (this.vy > 4) this.vy = 4;
        }

        this.y += this.vy;

        // Hitting the bottom = death only when fully off screen
        if (this.y > this.gameHeight) {
            this.hitBottom = true;
        }

        // Ceiling — just stop
        if (this.y < 0) {
            this.y = 0;
            this.vy = 0;
        }

        // Sprite animation update
        this.frameTimer += deltaTime;
        if (this.frameTimer >= this.frameInterval) {
            this.frameX = (this.frameX + 1) % (this.maxFrame + 1);
            this.frameTimer -= this.frameInterval;
        }
    }

    draw(ctx) {
        if (this.imageLoaded) {
            ctx.save();
            
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            ctx.rotate(this.vy * 0.05);
            
            ctx.drawImage(
                this.image, 
                0, this.frameX * this.sourceHeight, this.sourceWidth, this.sourceHeight, 
                -this.width / 2, -this.height / 2, this.width, this.height
            );
            
            ctx.restore();
        } else {
            // Fallback placeholder
            ctx.fillStyle = '#e8b800';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}
