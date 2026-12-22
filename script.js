const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const orphImg = new Image();
orphImg.src = "images/player.png";

const chocoImg = new Image();
chocoImg.src = "images/choco.webp";

const player = {
    x: canvas.width / 2 - 75,
    y: canvas.height - 170,
    w: 150,
    h: 150
};

let chocos = [];
let spawnTimer = 0;

window.addEventListener("mousemove", (e) => {
    player.x = e.clientX - player.w / 2;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
});

function spawnChoco() {
    const w = 38;
    const h = 18;
    let x = Math.random() * (canvas.width - w);

    // Keep new chocolate away from recent ones so they don't cluster
    for (let attempt = 0; attempt < 10; attempt++) {
        const tooClose = chocos.some(c => Math.abs(c.x - x) < 90 && c.y < 140);
        if (!tooClose) break;
        x = Math.random() * (canvas.width - w);
    }

    chocos.push({
        x,
        y: -h,
        w,
        h,
        speed: 3 + Math.random() * 1.5,
        angle: Math.random() * Math.PI * 2
    });
}

function loop() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(orphImg, player.x, player.y, player.w, player.h);

    spawnTimer++;
    if (spawnTimer > 55) {
        spawnChoco();
        spawnTimer = 0;
    }

    for (let i = chocos.length - 1; i >= 0; i--) {
        const c = chocos[i];
        c.y += c.speed;

        ctx.save();
        ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
        ctx.rotate(c.angle);
        ctx.drawImage(chocoImg, -c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();

        if (c.y > canvas.height + c.w) {
            chocos.splice(i, 1);
        }
    }

    requestAnimationFrame(loop);
}

loop();
