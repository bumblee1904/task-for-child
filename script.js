
const stars = document.getElementById("stars");
const balloons = document.getElementById("balloons");

// Create twinkling stars
for (let i = 0; i < 50; i++) {
    const star = document.createElement("span");

    star.className = "star";
    star.innerHTML = "✦";

    star.style.left = Math.random() * 100 + "vw";
    star.style.top = Math.random() * 100 + "vh";
    star.style.fontSize = (Math.random() * 12 + 8) + "px";
    star.style.animationDelay = Math.random() * 3 + "s";

    stars.appendChild(star);
}

// Create floating balloons
const balloonEmojis = ["🎈", "💛", "🎈", "✨"];

for (let i = 0; i < 12; i++) {
    const balloon = document.createElement("span");

    balloon.className = "balloon";
    balloon.innerHTML =
        balloonEmojis[Math.floor(Math.random() * balloonEmojis.length)];

    balloon.style.left = Math.random() * 100 + "vw";
    balloon.style.animationDuration = (8 + Math.random() * 10) + "s";
    balloon.style.animationDelay = Math.random() * 10 + "s";

    balloons.appendChild(balloon);
}

// Surprise button
const button = document.getElementById("surpriseBtn");
const message = document.getElementById("surpriseMessage");

button.addEventListener("click", function () {
    message.classList.add("show");
    button.innerHTML = "Surprise Opened! ❤️";

    // Confetti effect
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement("span");

        confetti.innerHTML = ["✨", "💛", "💖", "🎉"][
            Math.floor(Math.random() * 4)
        ];

        confetti.style.position = "fixed";
        confetti.style.left = Math.random() * 100 + "vw";
        confetti.style.top = "-30px";
        confetti.style.fontSize = "22px";
        confetti.style.zIndex = "10";
        confetti.style.pointerEvents = "none";
        confetti.style.transition = "transform 3s linear, opacity 3s";

        document.body.appendChild(confetti);

        requestAnimationFrame(() => {
            confetti.style.transform =
                `translateY(${window.innerHeight + 50}px) rotate(500deg)`;
            confetti.style.opacity = "0";
        });

        setTimeout(() => confetti.remove(), 3200);
    }
});
