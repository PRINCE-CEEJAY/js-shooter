const cvs = document.getElementById("shooter");
const ctx = cvs.getContext("2d");

// ================= SCREEN =================
const SCREEN = {
    width: 700,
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

const keys = {};

// ================= INPUT =================
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

// ================= IMAGES =================
let backgroundImg = new Image();
let playerImg = new Image();
let enemyImg = new Image();
let bulletImg = new Image();

backgroundImg.src = "assets/images/bg/background2.png";
playerImg.src = "assets/images/player.png";
enemyImg.src = "assets/images/villain.png";
bulletImg.src = "assets/images/bullet.png";

// ================= PLAYER =================
let player = {
    x: SCREEN.width / 2 - 32,
    y: SCREEN.height - 64,
    width: 64,
    height: 64,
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
    if (keys["ArrowLeft"] && player.x > 0)
        player.x -= player.speed;

    if (keys["ArrowRight"] && player.x < SCREEN.width - player.width)
        player.x += player.speed;
}

function HandleBullet() {
    // create bullet
    if (keys[" "] && !bulletCreated) {
        bulletCreated = true;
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
    enemies.forEach(e => {
        e.x += e.speed;

        if (e.x <= 0 || e.x >= SCREEN.width - e.width) {
            e.speed *= -1;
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

function Draw() {
    ctx.clearRect(0, 0, SCREEN.width, SCREEN.height);

    ctx.drawImage(backgroundImg, 0, 0, SCREEN.width, SCREEN.height);
    drawHeading();
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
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
