const cvs = document.getElementById("shooter");
const ctx = cvs.getContext("2d");

// ================= SCREEN =================
const SCREEN = {
    width: 800,
    height: 500
};

cvs.width = SCREEN.width;
cvs.height = SCREEN.height;

// ================= GAME STATE =================
const State = Object.freeze({
    Menu: "Menu",
    Playing: "Playing",
    Paused: "Paused",
    GameOver: "GameOver"
});

let currentState = State.Playing;

// ================= GAME DATA =================
let score = 0;
let lives = 4;
let numberOfEnemies = 7;
let bulletCreated = false;
let tiltAngle = 0;

const keys = {};

// ================= INPUT =================
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

// ================= IMAGES =================
let backgroundImg = new Image();
let playerImg = new Image();
let enemyImg = new Image();
let bulletImg = new Image();

backgroundImg.src = "assets/images/startScreenBackground.png";
playerImg.src = "assets/images/spaceship.png";
enemyImg.src = "assets/images/invader.png";
bulletImg.src = "assets/images/bullet.png";

// ================= AUDIO =================
let shoot = new Audio();
shoot.src = "assets/audio/shoot.wav";

// ================= PLAYER =================
let player = {
    x: SCREEN.width / 2 - 32,
    y: SCREEN.height - 64,
    width: 46,
    height: 46,
    speed: 8
};

// ================= BULLET =================
let bull = {
    x: 0,
    y: 0,
    width: 20,
    height: 20,
    speed: 12
};

// ================= ENEMIES =================
let enemies = [];

// AABB collision
function isOverlapping(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function spawnEnemy() {
    const size = 64;

    enemies.push({
        x: Math.random() * (SCREEN.width - size),
        y: Math.random() * (SCREEN.height / 2) + 32,
        width: size,
        height: size,
        speed: Math.random() * 3 + 1
    });
}

// initial enemies
for (let i = 0; i < numberOfEnemies; i++) {
    spawnEnemy();
}

// ================= UPDATE =================
function MovePlayer() {
    if (keys["ArrowLeft"] && player.x > 0){
        player.x -= player.speed;
        tiltAngle = -0.2;
    }

    if (keys["ArrowRight"] && player.x < SCREEN.width - player.width){
        player.x += player.speed;
        tiltAngle = 0.2;
    }
}

function HandleBullet() {
    // create bullet
    if (keys[" "] && !bulletCreated) {
        bulletCreated = true;
        shoot.play();
        bull.x = player.x + player.width / 2 - bull.width / 2;
        bull.y = player.y;
    }

    // move bullet
    if (bulletCreated) {
        bull.y -= bull.speed;

        if (bull.y + bull.height < 0) {
            bulletCreated = false;
        }
    }
}

function MoveEnemies() {
    enemies.forEach(enemy => {
        enemy.x += enemy.speed;

        if (enemy.x <= 0 || enemy.x >= SCREEN.width - enemy.width) {
            enemy.speed *= -1;
        }
    });
}

function checkCollision() {
    if (!bulletCreated) return;

    for (let i = enemies.length - 1; i >= 0; i--) {
        if (isOverlapping(enemies[i], bull)) {
            enemies.splice(i, 1);   // REMOVE ENEMY
            bulletCreated = false;  // DESTROY BULLET
            score += 10;
            break;
        }
    }
}

// ================= DRAW =================
function drawHeading() {
    ctx.fillStyle = "yellow";
    ctx.fillRect(0, 0, SCREEN.width, 32);

    ctx.fillStyle = "green";
    ctx.font = "24px Arial";
    ctx.fillText("Lives: " + lives, 20, 24);

    ctx.fillStyle = "red";
    ctx.fillText("Score: " + score, SCREEN.width - 150, 24);
}

function drawEnemies() {
    enemies.forEach(e =>
        ctx.drawImage(enemyImg, e.x, e.y, e.width, e.height)
    );
}
function drawPlayer(){
    ctx.save()

    ctx.translate(player.x + player.width/2, player.y+player.height / 2, player.width, player.height)
    
    ctx.rotate(tiltAngle)
    
    ctx.translate(-player.x - player.width/2, -player.y-player.height / 2, player.width, player.height)

    ctx.drawImage(playerImg, player.x, player.y-player.height/2, player.width, player.height);

    ctx.restore();

    tiltAngle = 0;
}
function Draw() {
    ctx.clearRect(0, 0, SCREEN.width, SCREEN.height);
    ctx.drawImage(backgroundImg, 0, 0, SCREEN.width, SCREEN.height);

    drawHeading();
    drawPlayer();
    drawEnemies();

    if (bulletCreated) {
        ctx.drawImage(bulletImg, bull.x, bull.y, bull.width, bull.height);
    }
}

// ================= GAME LOOP =================
function Update() {
    MovePlayer();
    HandleBullet();
    MoveEnemies();
    checkCollision();
}

function GameLoop() {
    if (currentState !== State.Playing) return;

    Update();
    Draw();
    requestAnimationFrame(GameLoop);
}

// ================= START =================
enemyImg.onload = () => {
    GameLoop();
};
