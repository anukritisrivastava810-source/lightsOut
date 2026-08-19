// ============================
// AUDIO SETUP
// ============================

const beepSound = new Audio("mixkit-censorship-beep-1082.wav");
beepSound.volume = 0.7;

const greenSound = new Audio("dragon-studio-racecar-rushing-by-386164.mp3");
greenSound.volume = 0.9;

// Reset & play helper
function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(() => {});
}

// ============================
// GAME STATE & CONFIGURATION
// ============================

const gameState = {
    playerName: '',
    currentRound: 0,
    totalRounds: 3,
    score: 0,
    roundResults: [],
    isPlaying: false,
    canTap: false,
    hasResponded: false,
    greenStartTime: 0,
    reactionTimes: [],
    difficulties: [
        { name: 'EASY', greenDuration: 600, color: '#00ff41' },
        { name: 'MEDIUM', greenDuration: 400, color: '#ffed00' },
        { name: 'HARD', greenDuration: 250, color: '#ff0040' }
    ]
};

// F1 Drivers for leaderboard avatars
const f1Drivers = [
    'https://i.pravatar.cc/150?img=12', // Avatar 1
    'https://i.pravatar.cc/150?img=13', // Avatar 2
    'https://i.pravatar.cc/150?img=14', // Avatar 3
    'https://i.pravatar.cc/150?img=15', // Avatar 4
    'https://i.pravatar.cc/150?img=16'  // Avatar 5
];

// ============================
// DOM ELEMENTS
// ============================

// Modals & Screens
const nameModal = document.getElementById('nameModal');
const leaderboardModal = document.getElementById('leaderboardModal');
const frontPage = document.getElementById('frontPage');
const gameScreen = document.getElementById('gameScreen');
const resultsScreen = document.getElementById('resultsScreen');

// Buttons
const enterGameBtn = document.getElementById('enterGameBtn');
const startRaceBtn = document.getElementById('startRaceBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
const leaderboardToggle = document.getElementById('leaderboardToggle');
const closeLeaderboard = document.getElementById('closeLeaderboard');
const leaderboardOverlay = document.getElementById('leaderboardOverlay');

// Inputs
const playerNameInput = document.getElementById('playerNameInput');

// Game Elements
const redLight = document.getElementById('redLight');
const orangeLight = document.getElementById('orangeLight');
const yellowLight = document.getElementById('yellowLight');
const greenLight = document.getElementById('greenLight');
const tapZone = document.getElementById('tapZone');

// Display Elements
const playerNameDisplay = document.getElementById('playerNameDisplay');
const currentRoundDisplay = document.getElementById('currentRound');
const difficultyDisplay = document.getElementById('difficulty');
const currentScoreDisplay = document.getElementById('currentScore');
const statusMessage = document.getElementById('statusMessage');
const reactionDisplay = document.getElementById('reactionDisplay');
const reactionTime = document.getElementById('reactionTime');
const reactionBarFill = document.getElementById('reactionBarFill');

// Results Elements
const finalScore = document.getElementById('finalScore');
const avgReaction = document.getElementById('avgReaction');
const bestTime = document.getElementById('bestTime');
const accuracy = document.getElementById('accuracy');
const motivationalMessage = document.getElementById('motivationalMessage');
const roundResultsList = document.getElementById('roundResultsList');
const progressCircle = document.getElementById('progressCircle');
const leaderboardList = document.getElementById('leaderboardList');
const confetti = document.getElementById('confetti');

// Canvas
const particleCanvas = document.getElementById('particleCanvas');

// ============================
// PARTICLE BACKGROUND ANIMATION
// ============================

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
        
        // Draw connections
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

// ============================
// CONFETTI ANIMATION
// ============================

function createConfetti() {
    const colors = ['#ff0040', '#ff6b00', '#ffed00', '#00ff41', '#00d9ff', '#ff00aa'];
    
    for (let i = 0; i < 100; i++) {
        const confettiPiece = document.createElement('div');
        confettiPiece.style.cssText = `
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
        confetti.appendChild(confettiPiece);
    }
}

// Add confetti animation CSS dynamically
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

// ============================
// LOCAL STORAGE MANAGEMENT
// ============================

function getLeaderboard() {
    const data = localStorage.getItem('f1LeaderboardData');
    return data ? JSON.parse(data) : [];
}

function saveToLeaderboard(name, score, avgTime, bestTime) {
    const leaderboard = getLeaderboard();
    
    leaderboard.push({
        name,
        score,
        avgTime,
        bestTime,
        timestamp: Date.now()
    });
    
    // Sort by score (descending), then by avgTime (ascending)
    leaderboard.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.avgTime - b.avgTime;
    });
    
    // Keep only top 5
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

// ============================
// EVENT LISTENERS
// ============================

// Name Input
enterGameBtn.addEventListener('click', handleNameSubmit);
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleNameSubmit();
});

// Game Flow
startRaceBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', resetGame);
viewLeaderboardBtn.addEventListener('click', () => showLeaderboard());

// Leaderboard
leaderboardToggle.addEventListener('click', () => showLeaderboard());
closeLeaderboard.addEventListener('click', () => hideLeaderboard());
leaderboardOverlay.addEventListener('click', () => hideLeaderboard());

// Tap Zone - ONLY responds to clicks inside the zone
tapZone.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent event from bubbling to gameScreen
    handleTap();
});

// Prevent clicks outside tap zone from being registered
gameScreen.addEventListener('click', (e) => {
    // Only handle if click is NOT on tap zone
    if (!tapZone.contains(e.target)) {
        e.stopPropagation();
    }
});

// ============================
// NAME SUBMISSION
// ============================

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

// ============================
// LEADERBOARD FUNCTIONS
// ============================

function showLeaderboard() {
    displayLeaderboard();
    leaderboardModal.classList.add('active');
}

function hideLeaderboard() {
    leaderboardModal.classList.remove('active');
}

// ============================
// GAME FLOW
// ============================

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
    
    // Update HUD
    currentRoundDisplay.textContent = `${gameState.currentRound}/3`;
    difficultyDisplay.textContent = difficulty.name;
    currentScoreDisplay.textContent = `${gameState.score}/3`;
    
    // Reset UI
    resetLights();
    tapZone.classList.remove('disabled');
    statusMessage.querySelector('.status-content').textContent = 'Get Ready...';
    statusMessage.className = 'status-message';
    reactionDisplay.classList.remove('show');
    
    // Start sequence after delay
    setTimeout(() => {
        startLightSequence(difficulty.greenDuration);
    }, 1500);
}

// ============================
// LIGHT SEQUENCE (RANDOMIZED)
// ============================

function startLightSequence(greenDuration) {
    gameState.canTap = true;
    
    // Generate random delays between each light (500ms – 2000ms per gap)
    const lights = [redLight, orangeLight, yellowLight, greenLight];
    const delays = [];
    let cumulativeDelay = 0;
    
    for (let i = 0; i < lights.length; i++) {
        // First light appears after a random initial wait,
        // each subsequent light has a random gap from the previous one
        const gap = Math.floor(Math.random() * 1500) + 500; // 500ms to 2000ms
        cumulativeDelay += gap;
        delays.push(cumulativeDelay);
    }
    
    lights.forEach((light, index) => {
        setTimeout(() => {
            if (!gameState.hasResponded) {
                // Deactivate all previous lights
                resetLights();
                // Activate current light
                light.classList.add('active');
                if (!light.classList.contains("green")) {
                    playSound(beepSound);
                }
                if (light.classList.contains("green")) {
                    playSound(greenSound);
                }

                
                // If it's the green light, start timing
                if (light === greenLight) {
                    gameState.greenStartTime = performance.now();
                    
                    // Auto-fail if no tap within green duration
                    setTimeout(() => {
                        if (!gameState.hasResponded) {
                            greenLight.classList.remove('active');
                            handleTooSlow();
                        }
                    }, greenDuration);
                }
            }
        }, delays[index]);
    });
}

// ============================
// USER INTERACTION
// ============================

function handleTap() {
    if (!gameState.isPlaying || !gameState.canTap || gameState.hasResponded) {
        return;
    }
    
    gameState.hasResponded = true;
    
    // Add visual feedback
    const ripple = tapZone.querySelector('.tap-ripple');
    ripple.style.opacity = '1';
    ripple.style.transform = 'scale(1)';
    setTimeout(() => {
        ripple.style.opacity = '0';
        ripple.style.transform = 'scale(0)';
    }, 600);
    
    if (greenLight.classList.contains('active')) {
        handlePerfectStart();
    } else {
        handleFalseStart();
    }
}

// ============================
// ROUND OUTCOMES
// ============================

function handlePerfectStart() {
    const reactionTimeMs = Math.round(performance.now() - gameState.greenStartTime);
    
    statusMessage.querySelector('.status-content').textContent = 'PERFECT START – ROUND WON';
    statusMessage.className = 'status-message perfect';
    
    gameState.score++;
    gameState.reactionTimes.push(reactionTimeMs);
    
    // Show reaction time
    reactionTime.textContent = reactionTimeMs;
    reactionDisplay.classList.add('show');
    
    // Calculate bar fill percentage (faster = more filled)
    const maxTime = 600; // 600ms is considered slow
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

// ============================
// ROUND TRANSITION
// ============================

function endRound() {
    gameState.isPlaying = false;
    gameState.canTap = false;
    tapZone.classList.add('disabled');

    const lastRoundResult = gameState.roundResults[gameState.roundResults.length - 1];

    setTimeout(() => {
        // ❌ If player LOST the round → go straight to results
        if (!lastRoundResult.won) {
            showResults();
            return;
        }

        // ✅ Player WON the round
        if (gameState.currentRound < gameState.totalRounds) {
            startRound(); // go to next round ONLY on win
        } else {
            showResults(); // won all rounds
        }
    }, 2500);
}


// ============================
// RESULTS SCREEN
// ============================

function showResults() {
    gameScreen.classList.remove('active');
    resultsScreen.classList.add('active');
    
    // Calculate statistics
    const wonRounds = gameState.roundResults.filter(r => r.won).length;
    const validTimes = gameState.reactionTimes.filter(t => t > 0);
    const avgTime = validTimes.length > 0 
        ? Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length) 
        : 0;
    const bestTimeValue = validTimes.length > 0 ? Math.min(...validTimes) : 0;
    const accuracyPercent = Math.round((wonRounds / gameState.totalRounds) * 100);
    
    // Update displays
    finalScore.textContent = gameState.score;
    avgReaction.textContent = avgTime > 0 ? `${avgTime}ms` : '---';
    bestTime.textContent = bestTimeValue > 0 ? `${bestTimeValue}ms` : '---';
    accuracy.textContent = `${accuracyPercent}%`;
    
    // Animate progress circle
    const circumference = 2 * Math.PI * 85;
    const progress = (gameState.score / gameState.totalRounds) * circumference;
    progressCircle.style.strokeDashoffset = circumference - progress;
    
    // Display motivational message
    displayMotivationalMessage(gameState.score);
    
    // Display round results
    displayRoundResults();
    
    // Save to leaderboard if score > 0
    if (gameState.score > 0 && avgTime > 0) {
        saveToLeaderboard(gameState.playerName, gameState.score, avgTime, bestTimeValue);
    }
    
    // Create confetti for good scores
    if (gameState.score >= 2) {
        createConfetti();
    }
}

function displayMotivationalMessage(score) {
    const messages = {
        3: { text: '🏆 F1 LEGEND! Lightning-fast reflexes.', icon: '🏆' },
        2: { text: '🔥 Solid performance! Almost podium level.', icon: '🔥' },
        1: { text: '⚡ Keep practicing. Speed comes with focus.', icon: '⚡' },
        0: { text: '🛑 Too many false starts. Try again!', icon: '🛑' }
    };
    
    const message = messages[score] || messages[0];
    motivationalMessage.querySelector('.message-text').textContent = message.text;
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

// ============================
// UTILITY FUNCTIONS
// ============================

function updateHUD() {
    currentRoundDisplay.textContent = `${gameState.currentRound}/3`;
    currentScoreDisplay.textContent = `${gameState.score}/3`;
}

function resetLights() {
    [redLight, orangeLight, yellowLight, greenLight].forEach(light => {
        light.classList.remove('active');
    });
}

function resetGame() {
    // Clear confetti
    confetti.innerHTML = '';
    
    resultsScreen.classList.remove('active');
    frontPage.classList.add('active');
    
    gameState.currentRound = 0;
    gameState.score = 0;
    gameState.roundResults = [];
    gameState.reactionTimes = [];
}

// ============================
// INITIALIZATION
// ============================

window.addEventListener('load', () => {
    // Initialize particle background
    initParticles();
    
    // Show name modal
    nameModal.classList.add('active');
    
    // Focus name input
    setTimeout(() => playerNameInput.focus(), 500);
});
