const CONFIG = {
    SYSTEM: {
        COLS: 50, ROWS: 50, NOISE_SCALE: 0.05, CANVAS_RATIO: 0.8,
        TIME_STEP: 0.05, GLOBAL_ROT_FREQ: 0.002, MOUSE_SENSITIVITY: 0.0005
    },
    BG: {
        SPACING: 22, WEIGHT: 4, RADIUS_BASE: 10, RADIUS_AMP: 40,
        ROT_FREQ: 4, ALPHA: 150, HUE_SPEED: 0.5, SAT: 180, BRI: 255
    },
    RING: {
        BASE_RADIUS: 150, WAVE_AMP: 40, WAVE_FREQ: 6, WAVE_SPEED: 2,
        ROT_SPEED: -0.005, STEP: 0.1, STROKE_WEIGHT: 2, HUE_OFFSET: 90,
        HUE_SPEED: 1.5, SAT: 150, BRI: 255, ALPHA: 150
    },
    ORBIT: {
        COUNT: 14, BASE_RADIUS: 230, WAVE_AMP: 25, WAVE_SPEED: 0.5,
        ROT_SPEED: 0.002, SIZE_BASE: 15, SIZE_AMP: 5, SIZE_SPEED: 1.5,
        HUE_SPEED: 0.5, SAT: 200, BRI: 255, ALPHA: 100
    }
};

let t = 0;
let noiseLUT = [];

function setup() {
    let size = min(windowWidth, windowHeight) * CONFIG.SYSTEM.CANVAS_RATIO;
    createCanvas(size, size, WEBGL);
    colorMode(HSB, 360, 255, 255, 255);
    
    for (let i = 0; i < CONFIG.SYSTEM.COLS; i++) {
        noiseLUT[i] = [];
        for (let j = 0; j < CONFIG.SYSTEM.ROWS; j++) {
            noiseLUT[i][j] = noise(i * CONFIG.SYSTEM.NOISE_SCALE, j * CONFIG.SYSTEM.NOISE_SCALE);
        }
    }
}

function draw() {
    blendMode(BLEND);
    background(0);
    blendMode(ADD);

    rotateZ(sin(frameCount * CONFIG.SYSTEM.GLOBAL_ROT_FREQ + mouseX * CONFIG.SYSTEM.MOUSE_SENSITIVITY) * 0.3);

    drawBackgroundParticles();
    drawCenterRing();
    drawOrbitingCircles();

    t += CONFIG.SYSTEM.TIME_STEP;
}

function drawBackgroundParticles() {
    const conf = CONFIG.BG;
    const sys = CONFIG.SYSTEM;
    strokeWeight(conf.WEIGHT); 

    for (let i = 0; i < sys.COLS; i++) {
        for (let j = 0; j < sys.ROWS; j++) {
            let nv = noiseLUT[i][j];
            let ang = nv * TWO_PI * conf.ROT_FREQ + t; 
            let radius = nv * conf.RADIUS_AMP + conf.RADIUS_BASE;
            let sx = (i - sys.COLS / 2) * conf.SPACING + cos(ang) * radius;
            let sy = (j - sys.ROWS / 2) * conf.SPACING + sin(ang) * radius;

            let hue = (nv * 360 + frameCount * conf.HUE_SPEED) % 360;
            stroke(hue, conf.SAT, conf.BRI, conf.ALPHA);
            point(sx, sy); 
        }
    }
}

function drawCenterRing() {
    const conf = CONFIG.RING;
    push();
    rotateZ(frameCount * conf.ROT_SPEED);
    noFill();
    strokeWeight(conf.STROKE_WEIGHT);
    beginShape();
    for (let a = 0; a < TWO_PI; a += conf.STEP) {
        let r = conf.BASE_RADIUS + conf.WAVE_AMP * sin(conf.WAVE_FREQ * a + t * conf.WAVE_SPEED);
        let x = r * cos(a);
        let y = r * sin(a);
        let hue = (a * conf.HUE_OFFSET + frameCount * conf.HUE_SPEED) % 360;
        stroke(hue, conf.SAT, conf.BRI, conf.ALPHA);
        vertex(x, y);
    }
    endShape(CLOSE);
    pop();
}

function drawOrbitingCircles() {
    const conf = CONFIG.ORBIT;
    push();
    rotateZ(frameCount * conf.ROT_SPEED);
    for (let i = 0; i < conf.COUNT; i++) {
        let r = conf.BASE_RADIUS + conf.WAVE_AMP * sin(t * conf.WAVE_SPEED + i);
        let ang = (TWO_PI / conf.COUNT) * i + t;
        let x = cos(ang) * r;
        let y = sin(ang) * r;

        let hue = (ang * 180 / PI + frameCount * conf.HUE_SPEED) % 360;
        fill(hue, conf.SAT, conf.BRI, conf.ALPHA);
        
        push();
        translate(x, y);
        let currentSize = conf.SIZE_BASE + conf.SIZE_AMP * sin(t * conf.SIZE_SPEED + i);
        ellipse(0, 0, currentSize);
        pop();
    }
    pop();
}

function windowResized() {
    resizeCanvas(min(windowWidth, windowHeight) * CONFIG.SYSTEM.CANVAS_RATIO, min(windowWidth, windowHeight) * CONFIG.SYSTEM.CANVAS_RATIO);
}