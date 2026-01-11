const { TetrisGame } = require('./tetris-game');

describe('TetrisGame - 集成测试', () => {
  let game;

  beforeEach(() => {
    game = new TetrisGame();
  });

  describe('完整游戏流程', () => {
    test('应该能够完成一次完整的方块下落和锁定', () => {
      game.startGame();
      
      const piece = game.getCurrentPiece();
      expect(piece).toBeDefined();
      
      while (!game.collision(piece, 0, 1)) {
        piece.y++;
      }
      
      game.mergePiece(piece);
      const board = game.getBoard();
      
      expect(piece.y).toBeGreaterThanOrEqual(0);
    });

    test('应该能够连续放置多个方块', () => {
      game.startGame();
      
      for (let i = 0; i < 5; i++) {
        const piece = game.getCurrentPiece();
        piece.y = 18;
        game.mergePiece(piece);
        game.currentPiece = game.createPiece();
      }
      
      const board = game.getBoard();
      const nonEmptyRows = board.filter(row => row.some(cell => cell !== 0));
      
      expect(nonEmptyRows.length).toBeGreaterThan(0);
    });
  });

  describe('得分系统', () => {
    test('得分应该随消除行数增加', () => {
      game.startGame();
      const initialScore = game.getScore();
      
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[19][col] = 1;
      }
      game.clearLines();
      
      expect(game.getScore()).toBeGreaterThan(initialScore);
    });

    test('等级应该随得分提升', () => {
      game.startGame();
      const board = game.getBoard();
      
      for (let row = 15; row < 20; row++) {
        for (let col = 0; col < 10; col++) {
          board[row][col] = 1;
        }
      }
      
      game.clearLines();
      
      expect(game.getLevel()).toBeGreaterThan(1);
    });
  });

  describe('复杂场景测试', () => {
    test('应该能够处理边界附近的移动', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      
      piece.x = 0;
      expect(game.movePiece('right')).toBe(true);
      
      piece.x = 8;
      expect(game.movePiece('right')).toBe(false);
    });

    test('应该能够处理堆叠场景', () => {
      game.createBoard();
      
      for (let i = 0; i < 5; i++) {
        const piece = game.createPiece(1);
        piece.x = 4;
        piece.y = 18 - i * 2;
        game.mergePiece(piece);
      }
      
      const board = game.getBoard();
      expect(board[18][5]).not.toBe(0);
      expect(board[18][4]).not.toBe(0);
      expect(board[19][5]).not.toBe(0);
      expect(board[19][4]).not.toBe(0);
    });

    test('应该能够处理消除多行的场景', () => {
      game.startGame();
      const board = game.getBoard();
      
      for (let row = 18; row <= 19; row++) {
        for (let col = 0; col < 10; col++) {
          board[row][col] = 1;
        }
      }
      
      const linesCleared = game.clearLines();
      expect(linesCleared).toBe(2);
      expect(game.getScore()).toBe(200);
    });

    test('应该能够处理游戏结束场景', () => {
      game.createBoard();
      
      for (let i = 0; i < 10; i++) {
        const piece = game.createPiece(1);
        piece.x = 4;
        piece.y = 18 - i * 2;
        game.mergePiece(piece);
      }
      
      game.currentPiece = game.createPiece();
      
      const result = game.gameUpdate();
      
      expect(result).toBe(false);
      expect(game.isGameOverState()).toBe(true);
    });
  });

  describe('性能测试', () => {
    test('应该能够快速处理大量方块', () => {
      game.startGame();
      const startTime = Date.now();
      
      for (let i = 0; i < 100; i++) {
        const piece = game.createPiece(i % 7);
        piece.y = 18;
        game.mergePiece(piece);
        game.clearLines();
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(1000);
    });

    test('碰撞检测应该高效', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        game.collision(piece);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(100);
    });
  });

  describe('边界条件测试', () => {
    test('应该处理方块在各个边缘的情况', () => {
      game.createBoard();
      const piece = game.createPiece(1);
      piece.x = 6;
      piece.y = 19;
      
      expect(game.collision(piece)).toBe(true);
    });

    test('应该处理空游戏板', () => {
      game.createBoard();
      expect(game.clearLines()).toBe(0);
    });

    test('应该处理满游戏板', () => {
      const board = game.getBoard();
      for (let row = 0; row < 20; row++) {
        for (let col = 0; col < 10; col++) {
          board[row][col] = 1;
        }
      }
      
      const linesCleared = game.clearLines();
      expect(linesCleared).toBe(20);
    });
  });

  describe('旋转边界测试', () => {
    test('I型方块在角落应该能够正常旋转', () => {
      const piece = game.createPiece(0);
      piece.x = 0;
      piece.y = 0;
      
      game.rotatePiece(piece);
      expect(piece.shape).not.toEqual([[1, 1, 1, 1]]);
    });

    test('方块靠近右边界旋转时不应该穿墙', () => {
      const piece = game.createPiece(2);
      piece.x = 8;
      piece.y = 0;
      
      const originalX = piece.x;
      game.rotatePiece(piece);
      
      expect(game.collision(piece)).toBe(false);
    });
  });

  describe('游戏暂停和恢复', () => {
    test('暂停期间不应该有任何游戏更新', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      const initialY = piece.y;
      
      game.togglePause();
      
      for (let i = 0; i < 10; i++) {
        game.gameUpdate();
      }
      
      expect(piece.y).toBe(initialY);
    });

    test('恢复后应该继续游戏更新', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      const initialY = piece.y;
      
      game.togglePause();
      game.togglePause();
      game.gameUpdate();
      
      expect(piece.y).toBe(initialY + 1);
    });
  });

  describe('连续操作测试', () => {
    test('应该能够连续移动方块', () => {
      game.createBoard();
      const piece = game.createPiece(0);
      piece.x = 3;
      game.currentPiece = piece;
      
      game.movePiece('left');
      game.movePiece('left');
      game.movePiece('right');
      
      expect(piece.x).toBe(2);
    });

    test('应该能够连续旋转方块', () => {
      game.startGame();
      const piece = game.createPiece(2);
      game.currentPiece = piece;
      
      const originalShape = JSON.parse(JSON.stringify(piece.shape));
      
      game.movePiece('rotate');
      game.movePiece('rotate');
      game.movePiece('rotate');
      game.movePiece('rotate');
      
      expect(piece.shape).toEqual(originalShape);
    });
  });
});