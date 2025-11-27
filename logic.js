const board = document.querySelector('.board');
const statusDisplay = document.getElementById('status');
const playAgainBtn = document.querySelector('.play-again');
const gameModeSelect = document.getElementById('mode');
const gameMarksSelect = document.getElementById('gameMarks');
const winsDisplay = document.getElementById('wins');
const lossesDisplay = document.getElementById('losses');
const drawsDisplay = document.getElementById('draws');

let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let playerMark = 'X';
let aiMark = 'O';
let gameActive = true;
let stats = { wins: 0, losses: 0, draws: 0 };

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function createBoard() {
    board.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', handleCellClick);
        board.appendChild(cell);
    }
}

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.dataset.index);

    if (gameBoard[clickedCellIndex] !== '' || !gameActive || currentPlayer !== playerMark) {
        return;
    }

    makeMove(clickedCellIndex, playerMark);

    if (gameActive && currentPlayer === aiMark) {
        setTimeout(() =>
            aiMakeMove(), 300
        );
    }

}

function makeMove(index, player) {
    gameBoard[index] = player;
    const cells = document.querySelectorAll('.cell');
    cells[index].textContent = player;
    cells[index].classList.add('taken', player.toLowerCase());

    checkResult();

    if (gameActive) {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }
}

function aiMakeMove() {
    const mode = gameModeSelect.value
    let moveIndex;

    if (mode === 'easy') {
        moveIndex = getRandomMove();
    } else if (mode === 'medium') {
        moveIndex = getMediumMove();
    } else {
        moveIndex = getBestMove();
    }

    if (moveIndex !== -1) {
        makeMove(moveIndex, aiMark);
    }
}

function getRandomMove() {
    const availableMoves = gameBoard.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function getMediumMove() {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] === aiMark && gameBoard[b] === aiMark && gameBoard[c] === '') return c;
        if (gameBoard[a] === aiMark && gameBoard[c] === aiMark && gameBoard[b] === '') return b;
        if (gameBoard[b] === aiMark && gameBoard[c] === aiMark && gameBoard[a] === '') return a;
    }

    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] === playerMark && gameBoard[b] === playerMark && gameBoard[c] === '') return c;
        if (gameBoard[a] === playerMark && gameBoard[c] === playerMark && gameBoard[b] === '') return b;
        if (gameBoard[b] === playerMark && gameBoard[c] === playerMark && gameBoard[a] === '') return a;
    }

    return getRandomMove();
}

function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < gameBoard.length; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = aiMark;
            let score = minimax(gameBoard, 0, false);
            gameBoard[i] = '';
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;

            }
        }
    }

    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    let result = checkWinner();
    if (result !== null) {
        if (result === aiMark) return 10 - depth;
        else if (result === playerMark) return depth - 10;
        return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if(board[i] !== '') continue;
            board[i] = aiMark;
            let score = minimax(board, depth + 1, false);
            board[i] = '';
            bestScore = Math.max(score, bestScore);

            
        }
        return bestScore
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < board.length; i++) {
            if(board[i] !== '') continue;
            board[i] = playerMark;
            let score = minimax(board, depth + 1, true);
            board[i] = '';
            bestScore = Math.min(score, bestScore);

            
        }
        return bestScore
    }

}

function checkWinner() {
    for (let condition in winningConditions) {
        const [a, b, c] = winningConditions[condition];
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            return gameBoard[a];
        }

    }

    if (!gameBoard.includes('')) {
        return 'draw';
    }

    return null;
}

function checkResult() {
    let winner = checkWinner();

    if (winner === playerMark) {
        statusDisplay.textContent = '🎉 You Won!';
        gameActive = false;
        stats.wins++;
        winsDisplay.textContent = stats.wins;
        highlightWinningCells();
    } else if (winner === aiMark) {
        statusDisplay.textContent = '😔 AI Won!';
        gameActive = false;
        stats.losses++;
        lossesDisplay.textContent = stats.losses;
        highlightWinningCells();
    } else if (winner === 'draw') {
        statusDisplay.textContent = '🤝 It\'s a Draw!';
        gameActive = false;
        stats.draws++;
        drawsDisplay.textContent = stats.draws;
    }
}

function highlightWinningCells() {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            const cells = document.querySelectorAll('.cell');
            cells[a].classList.add('winner');
            cells[b].classList.add('winner');
            cells[c].classList.add('winner');
        }
    }
}

function updateStatus() {
    if (gameActive) {
        statusDisplay.textContent = currentPlayer === playerMark ? 'Your Turn' : 'AI is thinking...';
    }
}

function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    statusDisplay.textContent = 'Your Turn';
    createBoard();
}

gameMarksSelect.addEventListener('change', (e) => {
    playerMark = e.target.value;
    aiMark = playerMark === 'X' ? 'O' : 'X';
    resetGame();
});

playAgainBtn.addEventListener('click', resetGame);

createBoard();
updateStatus();