const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const orphImg = new Image();
orphImg.src = "images/player.png";

const chocoImg = new Image();
chocoImg.src = "images/choco.webp";

const ghostImg = new Image();
ghostImg.src = "images/ghost.webp";

const player = {
    x: canvas.width / 2 - 75,
    y: canvas.height - 170,
    w: 150,
    h: 150
};

let chocos = [];
let crumbs = [];
let spawnTimer = 0;
let eatTimer = 0;
let score = 0;
const targetScore = 20;
let gameState = "playing"; 

function resetGame() {
    chocos = [];
    crumbs = [];
    spawnTimer = 0;
    eatTimer = 0;
    score = 0;
    gameState = "playing";
}

window.addEventListener("mousemove", (e) => {
    player.x = e.clientX - player.w / 2;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
});

window.addEventListener("click", () => {
    if (gameState !== "playing") resetGame();
});

window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r" && gameState !== "playing") {
        resetGame();
    }
});

function spawnChoco() {
    const ghostChance = score >= 10 ? 0.5 : 0.25;
    const isGhost = Math.random() < ghostChance;
    const w = isGhost ? 65 : 38;
    const h = isGhost ? 80 : 18;
    let x = Math.random() * (canvas.width - w);

    for (let attempt = 0; attempt < 10; attempt++) {
        const tooClose = chocos.some(c => Math.abs(c.x - x) < 90 && c.y < 140);
        if (!tooClose) break;
        x = Math.random() * (canvas.width - w);
    }

    chocos.push({
        type: isGhost ? "ghost" : "choco",
        x,
        y: -h,
        w,
        h,
        speed: isGhost ? 4 + Math.random() * 1.5 : 3 + Math.random() * 1.5,
        angle: isGhost ? 0 : Math.random() * Math.PI * 2
    });
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

function loop() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

  
    const scaleX = eatTimer > 0 ? 1.15 : 1;
    const scaleY = eatTimer > 0 ? 0.88 : 1;
    if (eatTimer > 0) eatTimer--;

    ctx.save();
    ctx.translate(player.x + player.w / 2, player.y + player.h);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(orphImg, -player.w / 2, -player.h, player.w, player.h);
    ctx.restore();


    const mouthBox = {
        x: player.x + player.w * 0.2,
        y: player.y + player.h * 0.2,
        w: player.w * 0.6,
        h: player.h * 0.6
    };

    if (gameState === "playing") {
        spawnTimer++;
        const spawnDelay = score >= 10 ? 35 : 55;
        if (spawnTimer > spawnDelay) {
            spawnChoco();
            spawnTimer = 0;
        }

        for (let i = chocos.length - 1; i >= 0; i--) {
            const c = chocos[i];
            c.y += c.speed;

            if (isColliding(mouthBox, c)) {
                if (c.type === "ghost") {
                    gameState = "lost";
                } else {
                    score++;
                    eatTimer = 10;
                    for (let k = 0; k < 6; k++) {
                        crumbs.push({
                            x: c.x + c.w / 2,
                            y: c.y + c.h / 2,
                            vx: (Math.random() - 0.5) * 6,
                            vy: -Math.random() * 4 - 1,
                            size: 3 + Math.random() * 3,
                            life: 20
                        });
                    }
                    chocos.splice(i, 1);
                    if (score >= targetScore) {
                        gameState = "won";
                    }
                    continue;
                }
            }

            ctx.save();
            ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
            ctx.rotate(c.angle);
            const img = c.type === "ghost" ? ghostImg : chocoImg;
            ctx.drawImage(img, -c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();

            if (c.y > canvas.height + c.h) {
                chocos.splice(i, 1);
            }
        }
    }


    for (let i = crumbs.length - 1; i >= 0; i--) {
        const p = crumbs[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3;
        p.life--;

        ctx.fillStyle = "#5c3317";
        ctx.fillRect(p.x, p.y, p.size, p.size);

        if (p.life <= 0) crumbs.splice(i, 1);
    }


    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${score} / ${targetScore}`, canvas.width - 24, 44);

    // End screen overlay
    if (gameState !== "playing") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = gameState === "won" ? "#7CFC00" : "#ff4d4d";
        ctx.font = "bold 52px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
            gameState === "won" ? "YOU WIN!" : "GAME OVER",
            canvas.width / 2,
            canvas.height / 2 - 20
        );

        ctx.fillStyle = "#fff";
        ctx.font = "22px sans-serif";
        ctx.fillText(
            "Click or press R to play again",
            canvas.width / 2,
            canvas.height / 2 + 28
        );
    }

    requestAnimationFrame(loop);
}

loop();
