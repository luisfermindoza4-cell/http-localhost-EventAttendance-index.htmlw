(() => {
    // itago ang lumang web na galing sa picture
    const style = document.createElement("style");
    style.textContent = "body::before, body::after { display: none !important; }";
    document.head.appendChild(style);

    const KULAY = "rgba(255,255,255,0.8)"; // kulay ng web
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:-1";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const SPOKES = 7, RINGS = 6;
    const mouse = { x: -999, y: -999 };
    let webs = [], hawak = null;

    function gumawaNgWeb(kanan) {
        const R = Math.min(innerWidth * 0.35, innerHeight * 0.75, 480);
        const kantoX = kanan ? document.documentElement.clientWidth : 0;
        const dir = kanan ? -1 : 1;
        const spokes = [];
        for (let s = 0; s < SPOKES; s++) {
            const a = (4 + s * 82 / (SPOKES - 1)) * Math.PI / 180;
            const nodes = [];
            for (let r = 0; r <= RINGS; r++) {
                const d = R * r / RINGS;
                const x = kantoX + dir * Math.cos(a) * d;
                const y = Math.sin(a) * d;
                nodes.push({ rx: x, ry: y, x, y, vx: 0, vy: 0, r, s });
            }
            spokes.push(nodes);
        }
        return spokes;
    }

    function setup() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = innerWidth * dpr;
        canvas.height = innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        webs = [gumawaNgWeb(false), gumawaNgWeb(true)];
        hawak = null;
    }

    addEventListener("resize", setup);
    setup();

    addEventListener("pointermove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // pindutin at hilahin ang web
    addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        let pinakamalapit = 60;
        webs.flat(2).forEach((n) => {
            const d = Math.hypot(n.x - e.clientX, n.y - e.clientY);
            if (n.r > 0 && d < pinakamalapit) { pinakamalapit = d; hawak = n; }
        });
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        if (hawak) e.preventDefault();
    });
    addEventListener("pointerup", () => hawak = null);
    addEventListener("pointercancel", () => hawak = null);

    function galaw(web, oras, phase) {
        web.forEach((spoke, s) => spoke.forEach((n, r) => {
            if (r === 0 || n === hawak) return;

            // mahinang hangin
            const hangin = Math.sin(oras / 900 + r * 0.6 + s * 0.4 + phase) * r * 0.8;
            n.vx += (n.rx + hangin - n.x) * 0.03;
            n.vy += (n.ry + hangin * 0.6 - n.y) * 0.03;

            // hinahatak ng mga katabi
            [web[s - 1]?.[r], web[s + 1]?.[r], spoke[r - 1], spoke[r + 1]].forEach((k) => {
                if (!k) return;
                n.vx += ((k.x - k.rx) - (n.x - n.rx)) * 0.04;
                n.vy += ((k.y - k.ry) - (n.y - n.ry)) * 0.04;
            });

            // umiiwas sa mouse
            const dx = n.x - mouse.x, dy = n.y - mouse.y;
            const d = Math.hypot(dx, dy);
            if (!hawak && d > 0 && d < 60) {
                n.vx += dx / d * (60 - d) * 0.03;
                n.vy += dy / d * (60 - d) * 0.03;
            }

            n.vx *= 0.92;
            n.vy *= 0.92;
        }));
        web.flat().forEach((n) => { n.x += n.vx; n.y += n.vy; });
    }

    function guhit(web) {
        ctx.strokeStyle = KULAY;
        ctx.lineWidth = 1.2;
        web.forEach((spoke) => {
            ctx.beginPath();
            spoke.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y));
            ctx.stroke();
        });

        ctx.lineWidth = 0.9;
        for (let r = 1; r <= RINGS; r++) {
            for (let s = 0; s < SPOKES - 1; s++) {
                const a = web[s][r], b = web[s + 1][r], kanto = web[s][0];
                const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                // nakakurba papunta sa kanto
                ctx.quadraticCurveTo(mx + (kanto.x - mx) * 0.12, my + (kanto.y - my) * 0.12, b.x, b.y);
                ctx.stroke();
            }
        }
    }

    function ulit(oras) {
        if (hawak) {
            hawak.x = mouse.x;
            hawak.y = mouse.y;
            hawak.vx = hawak.vy = 0;
        }
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        webs.forEach((web, i) => {
            galaw(web, oras, i * 2.5);
            guhit(web);
        });
        requestAnimationFrame(ulit);
    }
    requestAnimationFrame(ulit);
})();

// kusang tira ng sapot at mga gagamba
(() => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:15";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let tira = [];

    function resize() {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
    }
    addEventListener("resize", resize);
    resize();

    // kusang titira (1200 = bawat 1.2 segundo)
    function titira() {
        const kaliwa = Math.random() < 0.5;
        const x = canvas.width * (kaliwa ? 0.05 : 0.7) + Math.random() * canvas.width * 0.25;
        const y = canvas.height * (0.1 + Math.random() * 0.7);
        tira.push({ x, y, simula: performance.now() });
    }
    setInterval(() => { if (!document.hidden) titira(); }, 1200);

    function linya(x1, y1, x2, y2) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    function bilog(x, y, rx, ry, kulay) {
        ctx.fillStyle = kulay;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    function guhitTira(oras) {
        tira = tira.filter((t) => oras - t.simula < 1500);
        tira.forEach((t) => {
            const edad = Math.max(0, oras - t.simula);
            const lipad = Math.min(edad / 150, 1);
            const sx = t.x < canvas.width / 2 ? 0 : canvas.width;
            const sy = canvas.height;

            ctx.globalAlpha = Math.max(0, Math.min(1, (1500 - edad) / 500));
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.5;

            [-6, 0, 6].forEach((d) =>
                linya(sx + d * 3, sy, sx + (t.x - sx) * lipad, sy + (t.y - sy) * lipad));

            if (lipad === 1) {
                const laki = Math.max(0, Math.min((edad - 150) / 120, 1)) * 70;
                const punto = (i, r) => [
                    t.x + Math.cos(i * Math.PI / 4) * r,
                    t.y + Math.sin(i * Math.PI / 4) * r
                ];
                for (let i = 0; i < 8; i++) {
                    linya(t.x, t.y, ...punto(i, laki));
                    [0.35, 0.6, 0.85].forEach((f) =>
                        linya(...punto(i, laki * f), ...punto(i + 1, laki * f)));
                }
            }
        });
        ctx.globalAlpha = 1;
    }

    function gagamba(oras) {
        ctx.strokeStyle = "#2f6bff";
        ctx.lineWidth = 3.5;
        ctx.lineCap = ctx.lineJoin = "round";
        [-1, 1].forEach((gilid) => {
            for (let i = 0; i < 4; i++) {
                const kilos = Math.sin(oras / 200 + i * 1.5) * 3;
                ctx.beginPath();
                ctx.moveTo(0, -4 + i * 3);
                ctx.lineTo(gilid * 22, -18 + i * 11 + kilos);
                ctx.lineTo(gilid * 30, -8 + i * 13 + kilos);
                ctx.stroke();
            }
        });
        bilog(0, 12, 12, 16, "#e0162b");
        bilog(0, -8, 9, 8, "#e0162b");
        bilog(-3.5, -10, 2, 2.5, "#fff");
        bilog(3.5, -10, 2, 2.5, "#fff");
    }

    function ulit(oras) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        guhitTira(oras);

        [0.07, 0.22, 0.78, 0.93].forEach((puwesto, i) => {
            const simulaX = canvas.width * puwesto;
            const haba = canvas.height * [0.55, 0.3, 0.7, 0.4][i] + Math.sin(oras / 1200 + i * 3) * 50;
            const anggulo = Math.sin(oras / 900 + i * 2) * 0.12;
            const x = simulaX + Math.sin(anggulo) * haba;
            const y = Math.cos(anggulo) * haba;

            ctx.strokeStyle = "rgba(255,255,255,0.8)";
            ctx.lineWidth = 1;
            linya(simulaX, 0, x, y);

            ctx.save();
            ctx.translate(x, y);
            ctx.scale(0.8, 0.8);
            gagamba(oras);
            ctx.restore();
        });
        requestAnimationFrame(ulit);
    }
    requestAnimationFrame(ulit);
})();