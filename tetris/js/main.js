document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const nextCanvas = document.getElementById('nextPieceCanvas');
    const nextCtx = nextCanvas.getContext('2d');
    const startButton = document.getElementById('startButton');
    const scoreElement = document.getElementById('score');

    const ROWS = 20;
    const COLS = 10;
    const BLOCK_SIZE = 20;
    let board = [];
    let score = 0;
    let gameOver = true;
    let intervalId;

    const PIECES = [
        [[1, 1, 1, 1]], // I
        [[1, 1, 0], [0, 1, 1]], // Z
        [[0, 1, 1], [1, 1, 0]], // S
        [[1, 1], [1, 1]], // O
        [[1, 1, 1], [0, 1, 0]], // T
        [[1, 0, 0], [1, 1, 1]], // L
        [[0, 0, 1], [1, 1, 1]] // J
    ];

    const COLORS = ['cyan', 'red', 'lime', 'yellow', 'purple', 'orange', 'blue'];

    let currentPiece, nextPiece;
    let currentX, currentY;

    function initBoard() {
        for (let r = 0; r < ROWS; r++) {
            board[r] = new Array(COLS).fill(0);
        }
    }

    function createNewPiece() {
        const randomPiece = Math.floor(Math.random() * PIECES.length);
        const randomColor = Math.floor(Math.random() * COLORS.length);
        const piece = PIECES[randomPiece];

        return {
            shape: piece,
            color: COLORS[randomColor]
        };
    }

    function drawSquare(x, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        ctx.strokeStyle = '#222';
        ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    }

    function drawBoard() {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                drawSquare(c, r, board[r][c] ? board[r][c] : 'black');
            }
        }
    }

    function drawPiece(piece, x, y, context) {
        piece.shape.forEach((row, r) => {
            row.forEach((value, c) => {
                if (value === 1) {
                    context.fillStyle = piece.color;
                    context.fillRect((x + c) * BLOCK_SIZE, (y + r) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                    context.strokeStyle = '#222';
                    context.strokeRect((x + c) * BLOCK_SIZE, (y + r) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            });
        });
    }

    function collision(x, y, piece) {
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[r].length; c++) {
                if (piece.shape[r][c] === 1) {
                    let newX = c + x;
                    let newY = r + y;

                    if (newX < 0 || newX >= COLS || newY >= ROWS || board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    function lockPiece() {
        for (let r = 0; r < currentPiece.shape.length; r++) {
            for (let c = 0; c < currentPiece.shape[r].length; c++) {
                if (currentPiece.shape[r][c] === 1) {
                    board[currentY + r][currentX + c] = currentPiece.color;
                }
            }
        }
        clearLines();
        spawnPiece();
    }

    function clearLines() {
        let linesCleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r].every(cell => cell !== 0)) {
                board.splice(r, 1);
                board.unshift(new Array(COLS).fill(0));
                linesCleared++;
                r++;
            }
        }
        if (linesCleared > 0) {
            score += linesCleared * 100;
            scoreElement.innerText = score;
        }
    }

    function moveDown() {
        if (!collision(currentX, currentY + 1, currentPiece)) {
            currentY++;
        } else {
            lockPiece();
            if (collision(currentX, currentY, currentPiece)) {
                endGame();
            }
        }
    }

    function drop() {
        while (!collision(currentX, currentY + 1, currentPiece)) {
            currentY++;
        }
        lockPiece();
        if (collision(currentX, currentY, currentPiece)) {
            endGame();
        }
    }

    function rotate() {
        let rotatedPiece = [];
        const piece = currentPiece.shape;
        for (let c = 0; c < piece[0].length; c++) {
            let newRow = [];
            for (let r = piece.length - 1; r >= 0; r--) {
                newRow.push(piece[r][c]);
            }
            rotatedPiece.push(newRow);
        }

        if (!collision(currentX, currentY, { shape: rotatedPiece })) {
            currentPiece.shape = rotatedPiece;
        }
    }

    function update() {
        if (!gameOver) {
            moveDown();
            drawGame();
        }
    }

    function drawGame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawBoard();
        drawPiece(currentPiece, currentX, currentY, ctx);
        drawNextPiece();
    }

    function drawNextPiece() {
        nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
        drawPiece(nextPiece, 1, 1, nextCtx);
    }

    function spawnPiece() {
        currentPiece = nextPiece || createNewPiece();
        nextPiece = createNewPiece();
        currentX = Math.floor(COLS / 2) - Math.floor(currentPiece.shape[0].length / 2);
        currentY = 0;
        drawNextPiece();
    }

    function startGame() {
        if (!gameOver) return;
        gameOver = false;
        score = 0;
        scoreElement.innerText = score;
        initBoard();
        spawnPiece();
        clearInterval(intervalId);
        intervalId = setInterval(update, 1000);
        startButton.innerText = 'Reiniciar Juego';
    }

    function endGame() {
        gameOver = true;
        clearInterval(intervalId);
        alert('Juego Terminado! Puntuación: ' + score);
        startButton.innerText = 'Iniciar Juego';
    }

    startButton.addEventListener('click', startGame);

    document.addEventListener('keydown', e => {
        if (gameOver) return;
        switch (e.key) {
            case 'ArrowLeft':
                if (!collision(currentX - 1, currentY, currentPiece)) currentX--;
                break;
            case 'ArrowRight':
                if (!collision(currentX + 1, currentY, currentPiece)) currentX++;
                break;
            case 'ArrowDown':
                moveDown();
                break;
            case 'ArrowUp':
                rotate();
                break;
            case ' ':
                e.preventDefault();
                drop();
                break;
        }
        drawGame();
    });
});