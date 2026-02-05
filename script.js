const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const bgMusic = new Audio("sounds/bg-music.ogg");
bgMusic.loop = true;
bgMusic.volume = 0.4;
let musicStarted = false;

let started = false;
let gameOver = false;
let startTime;
let scoreTime = 0; 
let passedGhosts = 0; 

const platformImg = new Image();
platformImg.src = "image/platform.png";
const platform = {
  x: 0,
  y: canvas.height - 350,   
  w:150,
  h: 400,
  visible: true
};

const cowFrames = [];
for (let i = 1; i <= 3; i++) {
  const img = new Image();
  img.src = `image/cow${i}.png`;
  cowFrames.push(img);
}
let cowFrame = 0;
let cowFrameTimer = 0;
const player = { 
  x: platform.x +15 ,      
  y: platform.y - 20,    
  w: 100, 
  h: 100, 
  vy: 0 
};

const ghostFrames = [];
for (let i = 1; i <= 2; i++) {
  const img = new Image();
  img.src = `image/ghost${i}.png`;
  ghostFrames.push(img);
}
let ghostFrame = 0;
let ghostFrameTimer = 0;

const ghosts = [
  { x: 800, y: randomGhostY(), w: 60, h: 60, speed: 2, passed: false },
  { x: 1100, y: randomGhostY(), w: 60, h: 60, speed: 2, passed: false },
  { x: 1400, y: randomGhostY(), w: 60, h: 60, speed: 2, passed: false }
];

const cloudImg = new Image();
cloudImg.src = "image/cloud.png";
const clouds = [
  { x: 50, y: 80, speed: 0.3 },
  { x: 250, y: 120, speed: 0.25 },
  { x: 450, y: 70, speed: 0.2 }
];

function jump() {
  if (!gameOver && started) player.vy = -3.5;
}

canvas.addEventListener("mousedown", jump);
document.addEventListener("keydown", (e) => {
  if (e.code === "Enter") {
    if (!started) {
      started = true;
      platform.visible = false;
      startTime = Date.now();

      if (!musicStarted) {
        bgMusic.play();
        musicStarted = true;
      }

    } 
    else
       {
      jump();
    }
  }
});

function resetGame() {
  gameOver = false;
  started = false;
  platform.visible = true;
  player.y = platform.y - player.h;
  player.vy = 0;
  scoreTime = 0;
  passedGhosts = 0;
  ghosts.forEach((g, i) =>
     {
    g.x = 600 + i * 300;
    g.y = randomGhostY();
    g.passed = false;
  });
  clouds.forEach((c, i) =>
     {
    c.x = i * 200 + 50;
  });
}


function showGameOver() {
  const score = scoreTime + passedGhosts; 
  const msg = `Game Over!\nScore: ${score}\nTime: ${scoreTime}s\nPassed: ${passedGhosts}\n\nPress OK to restart, Cancel to exit.`;
 
  bgMusic.pause();
  bgMusic.currentTime = 0;
  musicStarted = false;

  const restart = confirm(msg);
  if (restart) resetGame();
  else window.location.reload();
}

function randomGhostY() {
  return Math.random() * (canvas.height - 150 - 50) + 50;
}
function update() {
  if (started && !gameOver)
     {
    player.vy += 0.08;
    player.y += player.vy;
    if (player.y + player.h > canvas.height) gameOver = true;
    
    cowFrameTimer++;
    if (cowFrameTimer > 10) {
      cowFrame = (cowFrame + 1) % cowFrames.length;
      cowFrameTimer = 0;
    }

    ghosts.forEach(g => {
      g.x -= g.speed;

      if(g.x + g.w < 0){
        g.x = canvas.width + Math.random() * 300;   
        g.y = Math.random() * (canvas.height - g.h); 
        passedGhosts++;  
      }
      const bufferX = 5; 
      const bufferY = 5; 

      if (
        player.x + bufferX < g.x + g.w - bufferX &&
        player.x + player.w - bufferX > g.x + bufferX &&
        player.y + bufferY < g.y + g.h - bufferY &&
        player.y + player.h - bufferY > g.y + bufferY
      ) gameOver = true;

      ghostFrameTimer++;
      if
       (ghostFrameTimer > 20)
        {
        ghostFrame = (ghostFrame + 1) % ghostFrames.length;ghostFrameTimer = 0;
        }
    });

    scoreTime = Math.floor((Date.now() - startTime) / 1000);
    
    clouds.forEach(c => {
      c.x -= c.speed;
      if (c.x < -160) {
        c.x = canvas.width + Math.random() * 100;
        const positions = [
          Math.random() * (150 - 50) + 50,  
          Math.random() * (350 - 200) + 200,
          Math.random() * (500 - 400) + 400  
        ];
        c.y = positions[Math.floor(Math.random() * positions.length)];
      }
    });
  }

  draw();
  if (gameOver) showGameOver();
  else requestAnimationFrame(update);
}

function draw() {
  ctx.fillStyle = "#FFD981";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  clouds.forEach(c=> ctx.drawImage(cloudImg, c.x, c.y, 160, 90));
  
  if (platform.visible) {
    ctx.drawImage(platformImg, platform.x, platform.y, platform.w, platform.h);
  }

  ctx.drawImage(cowFrames[cowFrame], player.x, player.y, player.w, player.h);
 
  ghosts.forEach(g => ctx.drawImage(ghostFrames[ghostFrame], g.x, g.y, g.w, g.h));
  
  ctx.fillStyle = "black";
  ctx.font = "bold italic 20px Arial";
  ctx.textAlign = "right";
  ctx.fillText(`Time: ${scoreTime}s`, canvas.width - 20, 30);
  ctx.fillText(`Passed: ${passedGhosts}`, canvas.width - 20, 55);
}

update();

