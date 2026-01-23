const cvs = document.getElementById("shooter");
const ctx = cvs.getContext("2d");

//set screen dimensions
const SCREEN = {
    width: 700,
    height: 500
}

cvs.width = SCREEN.width;
cvs.height = SCREEN.height;

//set game states
let State = Object.freeze({
    Menu: "Menu",
    Playing: "Playing",
    Puased: "Paused",
    GameOver: "GameOver"
})

let currentState = State.Playing;

let score = 0;
let lives = 4;
let numberOfEnemies = 7;
let bulletCreated = false;


const keys = {}

//get user input
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

let backgroundImg, playerImg, enemyImg, bulletImg;

//create player
let player = {
    x: SCREEN.width / 2 - 32,
    y: SCREEN.height - 64,
    width: 64,
    height: 64,
    speed: 8
}
//bullet
let bull = {
    x: player.x + 17,
    y: player.y - 22,
    speed: 8,
    width: 20,
    height: 20        
}
LoadImages();

function drawHeading(){
    //draw heading
    ctx.fillStyle = "yellow";
    ctx.fillRect(0, 0, SCREEN.width, 32)
    
    //draw lives
    ctx.fillStyle = "green";
    ctx.font = "38px Arial";
    ctx.fillText("Lives: " + lives, SCREEN.width / 4, 28);
    

    //draw score   
    ctx.fillStyle = "red";
    ctx.font = "35px Changa One";
    ctx.fillText("Score: " + score, SCREEN.width / 2, 28);
}

//create enemies
let enemies = [];

//check overlap before populating enemy array
function isOverlapping(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function spawnEnemy(enemies, width, height) {
    const enemySize = 64;
    const maxAttempts = 50;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        let enemy = {
            x: Math.random() * (SCREEN.width - enemySize),
            y: Math.floor(Math.random() * (SCREEN.height / 2) + 32),
            width: enemySize,
            height: enemySize,
            speed: Math.random() * 3 + 1
        };

        let overlapping = false;

        for (let existing of enemies) {
            if (isOverlapping(enemy, existing)) {
                overlapping = true;
                break;
            }
        }

        if (!overlapping) {
            enemies.push(enemy);
            return;
        }
    }

    console.warn("Could not place enemy without overlap");
}

// spawn enemies on count
for(let i = 0; i < numberOfEnemies; i++){
    spawnEnemy(enemies, 64, 64)
}

//load images
function LoadImages(){
    backgroundImg = new Image();
    backgroundImg.src = "assets/images/background.png"

    playerImg = new Image();
    playerImg.src = "assets/images/player.png"
    
    bulletImg = new Image();
    bulletImg.src = "assets/images/bullet.png"

    enemyImg = new Image();
    enemyImg.src = "assets/images/villain.png"
 
}

function MovePlayer(){   
        if(keys["ArrowLeft"] && player.x > 0 ) player.x -= player.speed;
        if(keys["ArrowRight"] && player.x < SCREEN.width - player.width) player.x += player.speed; 
    }
    
    function MakeBullet(){  
        ctx.drawImage(bulletImg, bull.x, bull.y, bull.width, bull.height)
        bulletCreated = true;
    }
    function MoveBullet(){
        bull.y -= bull.speed;
        if(bull.y < 0) bulletCreated = false;
        
        if(keys[" "] && !bulletCreated){
            bull.x = player.x + 17;
            bull.y = player.y - 22;
        }
}


function MoveEnemies(){
    enemies.forEach(ene => {
        ene.x -= ene.speed
        if(ene.x < 0) ene.speed += -1;
        if(ene.x > SCREEN.width - ene.width) ene.speed += 1;
    })
}


function drawEnemies(){
    enemies.forEach(villain => ctx.drawImage(enemyImg, villain.x, villain.y, villain.width, villain.height)); 
}

function GameLoop(){
    if(currentState != State.Playing) return;
    //clear screen first
    ctx.clearRect(0, 0, SCREEN.width, SCREEN.height);

    Update();
    Draw();

    requestAnimationFrame(GameLoop)
}

//start game when enemy has loaded
enemyImg.onload =() => {
    GameLoop();
}

function Draw(){
    //draw background
    ctx.drawImage(backgroundImg, 0, 0, SCREEN.width, SCREEN.height)

    //draw heading
    drawHeading();  
  
    //draw player
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height)

    //draw enemies
    drawEnemies();

    MakeBullet()
    
}

function Update(){
    MoveEnemies();
    MovePlayer();
    if(bulletCreated) MoveBullet();
}