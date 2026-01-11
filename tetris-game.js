const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1, 1], [0, 1, 0]],
    [[1, 1, 1], [1, 0, 0]],
    [[1, 1, 1], [0, 0, 1]],
    [[1, 1, 0], [0, 1, 1]],
    [[0, 1, 1], [1, 1, 0]]
];

const COLORS = [
    '#00f0f0',
    '#f0f000',
    '#a000f0',
    '#f00000',
    '#f0a000',
    '#00f000',
    '#0000f0'
];

class TetrisGame {
    constructor() {
        this.board = [];
        this.currentPiece = null;
        this.score = 0;
        this.level = 1;
        this.isPaused = false;
        this.isGameOver = false;
        this.gameLoop = null;
        this.createBoard();
    }

    createBoard() {
        this.board = [];
        for (let row = 0; row < ROWS; row++) {
            this.board[row] = [];
            for (let col = 0; col < COLS; col++) {
                this.board[row][col] = 0;
            }
        }
    }

    getBoard() {
        return this.board;
    }

    createPiece(shapeIndex) {
        const index = shapeIndex !== undefined ? shapeIndex : Math.floor(Math.random() * SHAPES.length);
        const shape = SHAPES[index];
        const color = index + 1;
        
        return {
            shape: shape,
            color: color,
            x: Math.floor((COLS - shape[0].length) / 2),
            y: 0
        };
    }

    getCurrentPiece() {
        return this.currentPiece;
    }

    collision(piece, offsetX = 0, offsetY = 0) {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    const newX = piece.x + col + offsetX;
                    const newY = piece.y + row + offsetY;
                    
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    
                    if (newY >= 0 && this.board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    rotatePiece(piece) {
        const rotated = piece.shape[0].map((_, i) =>
            piece.shape.map(row => row[i]).reverse()
        );
        
        const originalShape = piece.shape;
        piece.shape = rotated;
        
        if (this.collision(piece)) {
            piece.shape = originalShape;
            return false;
        }
        return true;
    }

    mergePiece(piece) {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    const y = piece.y + row;
                    const x = piece.x + col;
                    if (y >= 0 && x >= 0 && x < COLS && y < ROWS) {
                        this.board[y][x] = piece.color;
                    }
                }
            }
        }
    }

    clearLines() {
        let linesCleared = 0;
        
        for (let row = ROWS - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== 0)) {
                this.board.splice(row, 1);
                this.board.unshift(new Array(COLS).fill(0));
                linesCleared++;
                row++;
            }
        }
        
        if (linesCleared > 0) {
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.score / 500) + 1;
        }
        
        return linesCleared;
    }

    movePiece(direction) {
        if (!this.currentPiece || this.isPaused || this.isGameOver) {
            return false;
        }

        switch(direction) {
            case 'left':
                if (!this.collision(this.currentPiece, -1, 0)) {
                    this.currentPiece.x--;
                    return true;
                }
                break;
            case 'right':
                if (!this.collision(this.currentPiece, 1, 0)) {
                    this.currentPiece.x++;
                    return true;
                }
                break;
            case 'down':
                if (!this.collision(this.currentPiece, 0, 1)) {
                    this.currentPiece.y++;
                    return true;
                }
                break;
            case 'rotate':
                return this.rotatePiece(this.currentPiece);
        }
        
        return false;
    }

    gameUpdate() {
        if (this.isPaused || this.isGameOver) return false;
        
        if (!this.currentPiece) {
            this.currentPiece = this.createPiece();
        }
        
        if (!this.collision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
        } else {
            this.mergePiece(this.currentPiece);
            this.clearLines();
            this.currentPiece = this.createPiece();
            
            if (this.collision(this.currentPiece)) {
                this.isGameOver = true;
                return false;
            }
        }
        
        return true;
    }

    startGame() {
        this.createBoard();
        this.score = 0;
        this.level = 1;
        this.isGameOver = false;
        this.isPaused = false;
        this.currentPiece = this.createPiece();
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        return true;
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        return this.isPaused;
    }

    getScore() {
        return this.score;
    }

    getLevel() {
        return this.level;
    }

    isGameOverState() {
        return this.isGameOver;
    }
}

module.exports = { TetrisGame, SHAPES_CONST: SHAPES, COLORS_CONST: COLORS };