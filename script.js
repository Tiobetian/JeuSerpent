// Configuration du jeu
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

// Variables du jeu
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
    {x: 10, y: 10}
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;

// Initialisation
function init() {
    highScoreElement.textContent = highScore;
    generateFood();
    draw();
}

// Génération de la nourriture
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Vérifier que la nourriture n'apparaît pas sur le serpent
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Dessiner le jeu
function draw() {
    // Effacer le canvas
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Dessiner le quadrillage
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // Lignes verticales
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
    }
    
    // Lignes horizontales
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Dessiner le serpent
    ctx.fillStyle = '#00b894';
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        // Tête du serpent avec un style différent
        if (i === 0) {
            ctx.fillStyle = '#00d2aa';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            
            // Dessiner les yeux
            ctx.fillStyle = '#fff';
            ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, 3, 3);
            ctx.fillRect(segment.x * gridSize + 13, segment.y * gridSize + 4, 3, 3);
        } else {
            ctx.fillStyle = '#00b894';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        }
    }
    
    // Dessiner la nourriture (pomme)
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        2 * Math.PI
    );
    ctx.fill();
    
    // Dessiner la tige de la pomme
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(food.x * gridSize + gridSize / 2 - 1, food.y * gridSize, 2, 4);
}

// Mettre à jour le jeu
function update() {
    if (!gameRunning || gamePaused) return;
    
    // Calculer la nouvelle position de la tête
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // Vérifier les collisions avec les murs
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Vérifier les collisions avec le corps du serpent
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    // Ajouter la nouvelle tête
    snake.unshift(head);
    
    // Vérifier si le serpent mange la nourriture
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
        
        // Mettre à jour le meilleur score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        // Retirer la queue si pas de nourriture mangée
        snake.pop();
    }
}

// Fonction de jeu principal
function gameLoop() {
    update();
    draw();
    
    if (gameRunning) {
        setTimeout(gameLoop, 250); // Vitesse du jeu réduite
    }
}

// Démarrer le jeu
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        // Démarrer avec une direction par défaut si immobile
        if (dx === 0 && dy === 0) {
            dx = 1;
            dy = 0;
        }
        gameLoop();
    }
}

// Mettre en pause/reprendre
function togglePause() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        if (!gamePaused) {
            gameLoop();
        }
    }
}

// Réinitialiser le jeu
function resetGame() {
    snake = [{x: 10, y: 10}];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameRunning = false;
    gamePaused = false;
    gameOverElement.style.display = 'none';
    generateFood();
    draw();
}

// Game Over
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

// Contrôles clavier
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;
    
    const key = e.key;
    
    // Empêcher le mouvement inverse
    if (key === 'ArrowUp' && dy !== 1) {
        dx = 0;
        dy = -1;
    } else if (key === 'ArrowDown' && dy !== -1) {
        dx = 0;
        dy = 1;
    } else if (key === 'ArrowLeft' && dx !== 1) {
        dx = -1;
        dy = 0;
    } else if (key === 'ArrowRight' && dx !== -1) {
        dx = 1;
        dy = 0;
    }
});

// Contrôles tactiles pour mobile
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning || gamePaused) return;
    
    const touch = e.changedTouches[0];
    const touchEndX = touch.clientX;
    const touchEndY = touch.clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    const minSwipeDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Mouvement horizontal
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0 && dx !== -1) {
                // Swipe droite
                dx = 1;
                dy = 0;
            } else if (deltaX < 0 && dx !== 1) {
                // Swipe gauche
                dx = -1;
                dy = 0;
            }
        }
    } else {
        // Mouvement vertical
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0 && dy !== -1) {
                // Swipe bas
                dx = 0;
                dy = 1;
            } else if (deltaY < 0 && dy !== 1) {
                // Swipe haut
                dx = 0;
                dy = -1;
            }
        }
    }
});

// Événements des boutons
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('resetBtn').addEventListener('click', resetGame);
document.getElementById('restartBtn').addEventListener('click', () => {
    resetGame();
    // Redémarrer immédiatement avec une direction par défaut
    dx = 1;
    dy = 0;
    gameRunning = true;
    gamePaused = false;
    gameLoop();
});

// Initialiser le jeu au chargement
init();

// Boutons de direction à l'écran
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

function setDirection(newDx, newDy) {
    // Empêcher le demi-tour
    if (newDx === 1 && dx === -1) return;
    if (newDx === -1 && dx === 1) return;
    if (newDy === 1 && dy === -1) return;
    if (newDy === -1 && dy === 1) return;
    dx = newDx;
    dy = newDy;
}

if (btnUp && btnDown && btnLeft && btnRight) {
    const startIfNeeded = () => { if (!gameRunning && !gamePaused) startGame(); };
    btnUp.addEventListener('click', () => { setDirection(0, -1); startIfNeeded(); });
    btnDown.addEventListener('click', () => { setDirection(0, 1); startIfNeeded(); });
    btnLeft.addEventListener('click', () => { setDirection(-1, 0); startIfNeeded(); });
    btnRight.addEventListener('click', () => { setDirection(1, 0); startIfNeeded(); });

    // Support appui prolongé tactile
    [btnUp, btnDown, btnLeft, btnRight].forEach((btn) => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            btn.click();
        }, { passive: false });
    });
}
