import skyImageSrc from './assets/sky.jpeg';
import buildingsImageSrc from './assets/buildings.png';

export class Background {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;

        // Sky layer (slowest — far background)
        this.skyImage = new Image();
        this.skyImage.src = skyImageSrc;
        this.skyX = 0;
        this.skySpeed = 0.2; // Very slow parallax

        // Buildings layer (faster — closer to camera)
        this.buildingsImage = new Image();
        this.buildingsImage.src = buildingsImageSrc;
        this.buildingsX = 0;
        this.buildingsSpeed = 0.6; // Faster parallax
    }

    update(deltaTime, gameSpeed) {
        // Scroll sky
        this.skyX -= gameSpeed * this.skySpeed * (deltaTime / 16);
        // Scroll buildings
        this.buildingsX -= gameSpeed * this.buildingsSpeed * (deltaTime / 16);
    }

    draw(ctx) {
        // --- Draw Sky (covers the full canvas, tiles seamlessly) ---
        if (this.skyImage.complete && this.skyImage.width > 0) {
            // Scale sky to fill the full canvas height
            let skyScale = this.gameHeight / this.skyImage.height;
            let skyDrawWidth = this.skyImage.width * skyScale;

            // Wrap the x position so it loops seamlessly
            let skyOffset = this.skyX % skyDrawWidth;
            if (skyOffset > 0) skyOffset -= skyDrawWidth;

            for (let x = skyOffset; x < this.gameWidth; x += skyDrawWidth) {
                ctx.drawImage(this.skyImage, x, 0, skyDrawWidth, this.gameHeight);
            }

            // Dim the sky for clarity
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, this.gameWidth, this.gameHeight);
        } else {
            // Fallback gradient sky
            let gradient = ctx.createLinearGradient(0, 0, 0, this.gameHeight);
            gradient.addColorStop(0, '#0b0e2a');
            gradient.addColorStop(1, '#1a1040');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, this.gameWidth, this.gameHeight);
        }

        // --- Draw Buildings (anchored to bottom, scrolling faster) ---
        if (this.buildingsImage.complete && this.buildingsImage.width > 0) {
            // Scale buildings so they take up ~60% of screen height, pushed 30% lower
            let buildingsTargetHeight = this.gameHeight * 0.6;
            let buildingsScale = buildingsTargetHeight / this.buildingsImage.height;
            let buildingsDrawWidth = this.buildingsImage.width * buildingsScale;
            let buildingsDrawHeight = buildingsTargetHeight;
            let buildingsY = this.gameHeight - buildingsDrawHeight + (this.gameHeight * 0.3);

            // Wrap the x position so it loops seamlessly
            let buildingsOffset = this.buildingsX % buildingsDrawWidth;
            if (buildingsOffset > 0) buildingsOffset -= buildingsDrawWidth;

            for (let x = buildingsOffset; x < this.gameWidth; x += buildingsDrawWidth) {
                ctx.drawImage(
                    this.buildingsImage,
                    x, buildingsY, buildingsDrawWidth, buildingsDrawHeight
                );
            }
        }
    }

    resize(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
    }
}
