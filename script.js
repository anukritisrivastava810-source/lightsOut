const beepSound = new Audio("mixkit-censorship-beep-1082.wav");
beepSound.volume = 0.7;

const greenSound = new Audio("dragon-studio-racecar-rushing-by-386164.mp3");
greenSound.volume = 0.9;

function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(() => { });
}

const gameState = {
    playerName: '',
    currentRound: 0,
    totalRounds: 3,
    score: 0,
    roundResults: [],
    isPlaying: false,
    canTap: false,
    hasResponded: false,
    lightsOut: false,
    greenStartTime: 0,
    reactionTimes: [],
    difficulties: [
        { name: 'EASY', reactionWindow: 600, color: '#00ff41' },
        { name: 'MEDIUM', reactionWindow: 400, color: '#ffed00' },
        { name: 'HARD', reactionWindow: 250, color: '#ff0040' }
    ]
};

const f1Drivers = [
    'https://i.pravatar.cc/150?img=12',
    'https://i.pravatar.cc/150?img=13',
    'https://i.pravatar.cc/150?img=14',
    'https://i.pravatar.cc/150?img=15',
    'https://i.pravatar.cc/150?img=16'
];

const nameModal = document.getElementById('nameModal');
const leaderboardModal = document.getElementById('leaderboardModal');
const frontPage = document.getElementById('frontPage');
const gameScreen = document.getElementById('gameScreen');
const resultsScreen = document.getElementById('resultsScreen');

const enterGameBtn = document.getElementById('enterGameBtn');
const startRaceBtn = document.getElementById('startRaceBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
const leaderboardToggle = document.getElementById('leaderboardToggle');
const closeLeaderboard = document.getElementById('closeLeaderboard');
const leaderboardOverlay = document.getElementById('leaderboardOverlay');

const playerNameInput = document.getElementById('playerNameInput');

const lightColumns = [
    document.getElementById('lightCol1'),
    document.getElementById('lightCol2'),
    document.getElementById('lightCol3'),
    document.getElementById('lightCol4'),
    document.getElementById('lightCol5'),
];
const tapZone = document.getElementById('tapZone');

const playerNameDisplay = document.getElementById('playerNameDisplay');
const currentRoundDisplay = document.getElementById('currentRound');
const difficultyDisplay = document.getElementById('difficulty');
const currentScoreDisplay = document.getElementById('currentScore');
const statusMessage = document.getElementById('statusMessage');
const reactionDisplay = document.getElementById('reactionDisplay');
const reactionTime = document.getElementById('reactionTime');
const reactionBarFill = document.getElementById('reactionBarFill');

const finalScore = document.getElementById('finalScore');
const avgReaction = document.getElementById('avgReaction');
const bestTime = document.getElementById('bestTime');
const accuracy = document.getElementById('accuracy');
const motivationalMessage = document.getElementById('motivationalMessage');
const roundResultsList = document.getElementById('roundResultsList');
const progressCircle = document.getElementById('progressCircle');
const leaderboardList = document.getElementById('leaderboardList');
const confetti = document.getElementById('confetti');

const particleCanvas = document.getElementById('particleCanvas');

function initParticles() {
    const ctx = particleCanvas.getContext('2d');
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 50;

    class Particle {
        constructor() {
            this.x = Math.random() * particleCanvas.width;
            this.y = Math.random() * particleCanvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.2;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > particleCanvas.width) this.x = 0;
            if (this.x < 0) this.x = particleCanvas.width;
            if (this.y > particleCanvas.height) this.y = 0;
            if (this.y < 0) this.y = particleCanvas.height;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 150) {
                    ctx.strokeStyle = `rgba(0, 217, 255, ${0.2 * (1 - distance / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(animate);
    }

    animate();

    window.addEventListener('resize', () => {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    });
}

function createConfetti() {
    const colors = ['#ff0040', '#ff6b00', '#ffed00', '#00ff41', '#00d9ff', '#ff00aa'];

    for (let i = 0; i < 100; i++) {
        const piece = document.createElement('div');
        piece.style.cssText = `
            position: absolute;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -10%;
            opacity: ${Math.random() * 0.8 + 0.2};
            animation: confettiFall ${Math.random() * 3 + 2}s linear infinite;
            animation-delay: ${Math.random() * 2}s;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            transform: rotate(${Math.random() * 360}deg);
        `;
        confetti.appendChild(piece);
    }
}

const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        to {
            top: 110%;
            transform: translateY(0) rotate(720deg);
        }
    }
`;
document.head.appendChild(confettiStyle);

function getLeaderboard() {
    const data = localStorage.getItem('f1LeaderboardData');
    return data ? JSON.parse(data) : [];
}

function saveToLeaderboard(name, score, avgTime, bestTime) {
    const leaderboard = getLeaderboard();

    leaderboard.push({ name, score, avgTime, bestTime, timestamp: Date.now() });

    leaderboard.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.avgTime - b.avgTime;
    });

    const top5 = leaderboard.slice(0, 5);
    localStorage.setItem('f1LeaderboardData', JSON.stringify(top5));
    return top5;
}

function displayLeaderboard() {
    const leaderboard = getLeaderboard();
    leaderboardList.innerHTML = '';

    if (leaderboard.length === 0) {
        leaderboardList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: rgba(255, 255, 255, 0.5);">
                <p style="font-size: 1.2rem; margin-bottom: 0.5rem;">No records yet</p>
                <p style="font-size: 0.9rem;">Be the first to set a time!</p>
            </div>
        `;
        return;
    }

    leaderboard.forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        const rankClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'other';

        item.innerHTML = `
            <div class="leaderboard-rank ${rankClass}">${index + 1}</div>
            <img src="${f1Drivers[index]}" alt="Avatar" class="leaderboard-avatar">
            <div class="leaderboard-info">
                <div class="leaderboard-name">${entry.name}</div>
                <div class="leaderboard-time">Avg: ${entry.avgTime}ms</div>
            </div>
            <div class="leaderboard-score">${entry.score}/3</div>
        `;

        leaderboardList.appendChild(item);
    });
}

enterGameBtn.addEventListener('click', handleNameSubmit);
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleNameSubmit();
});

startRaceBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', resetGame);
viewLeaderboardBtn.addEventListener('click', () => showLeaderboard());

leaderboardToggle.addEventListener('click', () => showLeaderboard());
closeLeaderboard.addEventListener('click', () => hideLeaderboard());
leaderboardOverlay.addEventListener('click', () => hideLeaderboard());

tapZone.addEventListener('click', (e) => {
    e.stopPropagation();
    handleTap();
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameState.isPlaying) {
        e.preventDefault();
        handleTap();
    }
});

gameScreen.addEventListener('click', (e) => {
    if (!tapZone.contains(e.target)) {
        e.stopPropagation();
    }
});

function handleNameSubmit() {
    const name = playerNameInput.value.trim();

    if (name.length < 2) {
        playerNameInput.style.borderColor = '#ff0040';
        playerNameInput.placeholder = 'Name too short!';
        setTimeout(() => {
            playerNameInput.style.borderColor = '';
            playerNameInput.placeholder = 'Enter your name';
        }, 2000);
        return;
    }

    gameState.playerName = name;
    playerNameDisplay.textContent = name;
    nameModal.classList.remove('active');
    frontPage.classList.add('active');
}

function showLeaderboard() {
    displayLeaderboard();
    leaderboardModal.classList.add('active');
}

function hideLeaderboard() {
    leaderboardModal.classList.remove('active');
}

function startGame() {
    frontPage.classList.remove('active');
    gameScreen.classList.add('active');

    gameState.currentRound = 0;
    gameState.score = 0;
    gameState.roundResults = [];
    gameState.reactionTimes = [];

    updateHUD();
    startRound();
}

function startRound() {
    gameState.currentRound++;
    gameState.isPlaying = true;
    gameState.canTap = false;
    gameState.hasResponded = false;

    const difficulty = gameState.difficulties[gameState.currentRound - 1];

    currentRoundDisplay.textContent = `${gameState.currentRound}/3`;
    difficultyDisplay.textContent = difficulty.name;
    currentScoreDisplay.textContent = `${gameState.score}/3`;

    resetLights();
    tapZone.classList.remove('disabled');
    statusMessage.querySelector('.status-content').textContent = 'Get Ready...';
    statusMessage.className = 'status-message';
    reactionDisplay.classList.remove('show');

    setTimeout(() => {
        startLightSequence(difficulty.reactionWindow);
    }, 1500);
}

function startLightSequence(reactionWindow) {
    // Phase 1: Light up columns one by one (additive, ~1s apart)
    const columnDelay = 1000; // 1 second between each column

    lightColumns.forEach((col, index) => {
        setTimeout(() => {
            if (gameState.hasResponded) return;

            // Activate all lights in this column
            const lights = col.querySelectorAll('.light');
            lights.forEach(light => light.classList.add('active'));

            playSound(beepSound);
        }, columnDelay * (index + 1));
    });

    // Phase 2: After all 5 columns are lit, wait random delay then lights out
    const allLitTime = columnDelay * 5;
    const randomDelay = 1000 + Math.random() * 3000; // 1-4 seconds random

    setTimeout(() => {
        if (gameState.hasResponded) return;

        // LIGHTS OUT — GO!
        gameState.lightsOut = true;
        gameState.canTap = true;
        gameState.greenStartTime = performance.now();

        // Turn off all lights simultaneously
        lightColumns.forEach(col => {
            col.classList.add('lights-out');
            const lights = col.querySelectorAll('.light');
            lights.forEach(light => light.classList.remove('active'));
        });

        playSound(greenSound);

        // Auto-fail if no response within reaction window
        setTimeout(() => {
            if (!gameState.hasResponded) {
                handleTooSlow();
            }
        }, reactionWindow);
    }, allLitTime + randomDelay);
}

function handleTap() {
    if (!gameState.isPlaying || gameState.hasResponded) return;

    gameState.hasResponded = true;

    const ripple = tapZone.querySelector('.tap-ripple');
    ripple.style.opacity = '1';
    ripple.style.transform = 'scale(1)';
    setTimeout(() => {
        ripple.style.opacity = '0';
        ripple.style.transform = 'scale(0)';
    }, 600);

    if (gameState.lightsOut) {
        // Lights are out — valid reaction
        handlePerfectStart();
    } else {
        // Lights still on — jump start!
        handleFalseStart();
    }
}

function handlePerfectStart() {
    const reactionTimeMs = Math.round(performance.now() - gameState.greenStartTime);

    statusMessage.querySelector('.status-content').textContent = 'PERFECT START – ROUND WON';
    statusMessage.className = 'status-message perfect';

    gameState.score++;
    gameState.reactionTimes.push(reactionTimeMs);

    reactionTime.textContent = reactionTimeMs;
    reactionDisplay.classList.add('show');

    const maxTime = 600;
    const fillPercent = Math.max(0, Math.min(100, ((maxTime - reactionTimeMs) / maxTime) * 100));
    reactionBarFill.style.width = `${fillPercent}%`;

    gameState.roundResults.push({
        round: gameState.currentRound,
        won: true,
        reactionTime: reactionTimeMs,
        message: 'Perfect Start'
    });

    updateHUD();
    endRound();
}

function handleFalseStart() {
    statusMessage.querySelector('.status-content').textContent = 'FALSE START – ROUND LOST';
    statusMessage.className = 'status-message false-start';

    resetLights();

    gameState.roundResults.push({
        round: gameState.currentRound,
        won: false,
        reactionTime: null,
        message: 'False Start'
    });

    updateHUD();
    endRound();
}

function handleTooSlow() {
    statusMessage.querySelector('.status-content').textContent = 'TOO SLOW – ROUND LOST';
    statusMessage.className = 'status-message too-slow';

    gameState.roundResults.push({
        round: gameState.currentRound,
        won: false,
        reactionTime: null,
        message: 'Too Slow'
    });

    updateHUD();
    endRound();
}

function endRound() {
    gameState.isPlaying = false;
    gameState.canTap = false;
    tapZone.classList.add('disabled');

    const lastResult = gameState.roundResults[gameState.roundResults.length - 1];

    setTimeout(() => {
        if (!lastResult.won) {
            showResults();
            return;
        }

        if (gameState.currentRound < gameState.totalRounds) {
            startRound();
        } else {
            showResults();
        }
    }, 2500);
}

function showResults() {
    gameScreen.classList.remove('active');
    resultsScreen.classList.add('active');

    const wonRounds = gameState.roundResults.filter(r => r.won).length;
    const validTimes = gameState.reactionTimes.filter(t => t > 0);
    const avgTime = validTimes.length > 0
        ? Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length)
        : 0;
    const bestTimeValue = validTimes.length > 0 ? Math.min(...validTimes) : 0;
    const accuracyPercent = Math.round((wonRounds / gameState.totalRounds) * 100);

    finalScore.textContent = gameState.score;
    avgReaction.textContent = avgTime > 0 ? `${avgTime}ms` : '---';
    bestTime.textContent = bestTimeValue > 0 ? `${bestTimeValue}ms` : '---';
    accuracy.textContent = `${accuracyPercent}%`;

    const circumference = 2 * Math.PI * 85;
    const progress = (gameState.score / gameState.totalRounds) * circumference;
    progressCircle.style.strokeDashoffset = circumference - progress;

    displayMotivationalMessage(gameState.score);
    displayRoundResults();

    if (gameState.score > 0 && avgTime > 0) {
        saveToLeaderboard(gameState.playerName, gameState.score, avgTime, bestTimeValue);
    }

    if (gameState.score >= 2) {
        createConfetti();
    }
}

function displayMotivationalMessage(score) {
    const messages = {
        3: '🏆 F1 LEGEND! Lightning-fast reflexes.',
        2: '🔥 Solid performance! Almost podium level.',
        1: '⚡ Keep practicing. Speed comes with focus.',
        0: '🛑 Too many false starts. Try again!'
    };

    motivationalMessage.querySelector('.message-text').textContent = messages[score] || messages[0];
}

function displayRoundResults() {
    roundResultsList.innerHTML = '';

    gameState.roundResults.forEach((result, index) => {
        const item = document.createElement('div');
        item.className = `round-result-item ${result.won ? 'won' : 'lost'}`;
        const difficulty = gameState.difficulties[index];

        item.innerHTML = `
            <div>
                <div class="round-label">Round ${result.round} - ${difficulty.name}</div>
                ${result.won ? `<div class="reaction-time-text">${result.reactionTime}ms</div>` : ''}
            </div>
            <div class="round-status">${result.won ? 'WON ✓' : result.message.toUpperCase() + ' ✗'}</div>
        `;

        roundResultsList.appendChild(item);
    });
}

function updateHUD() {
    currentRoundDisplay.textContent = `${gameState.currentRound}/3`;
    currentScoreDisplay.textContent = `${gameState.score}/3`;
}

function resetLights() {
    gameState.lightsOut = false;
    lightColumns.forEach(col => {
        col.classList.remove('lights-out');
        const lights = col.querySelectorAll('.light');
        lights.forEach(light => light.classList.remove('active'));
    });
}

function resetGame() {
    confetti.innerHTML = '';
    resultsScreen.classList.remove('active');
    frontPage.classList.add('active');

    gameState.currentRound = 0;
    gameState.score = 0;
    gameState.roundResults = [];
    gameState.reactionTimes = [];
}

window.addEventListener('load', () => {
    initParticles();
    nameModal.classList.add('active');
    setTimeout(() => playerNameInput.focus(), 500);
});
