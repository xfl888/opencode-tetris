const { TetrisGame, SHAPES_CONST } = require('./tetris-game');

describe('TetrisGame - 单元测试', () => {
  let game;

  beforeEach(() => {
    game = new TetrisGame();
  });

  describe('游戏初始化', () => {
    test('应该创建正确大小的游戏板', () => {
      const board = game.getBoard();
      expect(board.length).toBe(20);
      expect(board[0].length).toBe(10);
    });

    test('初始游戏板应该全部为0', () => {
      const board = game.getBoard();
      board.forEach(row => {
        row.forEach(cell => {
          expect(cell).toBe(0);
        });
      });
    });

    test('初始分数应该为0', () => {
      expect(game.getScore()).toBe(0);
    });

    test('初始等级应该为1', () => {
      expect(game.getLevel()).toBe(1);
    });

    test('游戏开始时不应该处于暂停状态', () => {
      expect(game.isPaused).toBe(false);
    });

    test('游戏开始时不应该处于结束状态', () => {
      expect(game.isGameOverState()).toBe(false);
    });
  });

  describe('方块创建', () => {
    test('应该创建所有7种类型的方块', () => {
      SHAPES_CONST.forEach((_, index) => {
        const piece = game.createPiece(index);
        expect(piece).toBeDefined();
        expect(piece.shape).toEqual(SHAPES_CONST[index]);
        expect(piece.color).toBe(index + 1);
      });
    });

    test('方块应该在游戏板中央生成', () => {
      const piece = game.createPiece(0);
      const boardWidth = game.getBoard()[0].length;
      const expectedX = Math.floor((boardWidth - piece.shape[0].length) / 2);
      expect(piece.x).toBe(expectedX);
      expect(piece.y).toBe(0);
    });

    test('不指定类型时应该随机创建方块', () => {
      const piece1 = game.createPiece();
      const piece2 = game.createPiece();
      expect(piece1).toBeDefined();
      expect(piece2).toBeDefined();
    });
  });

  describe('碰撞检测', () => {
    test('方块在边界内不应该检测到碰撞', () => {
      const piece = game.createPiece(0);
      expect(game.collision(piece)).toBe(false);
    });

    test('方块碰到左边界应该检测到碰撞', () => {
      const piece = game.createPiece(0);
      piece.x = -1;
      expect(game.collision(piece)).toBe(true);
    });

    test('方块碰到右边界应该检测到碰撞', () => {
      const piece = game.createPiece(0);
      piece.x = 10;
      expect(game.collision(piece)).toBe(true);
    });

    test('方块碰到下边界应该检测到碰撞', () => {
      const piece = game.createPiece(0);
      piece.y = 20;
      expect(game.collision(piece)).toBe(true);
    });

    test('方块碰到已放置的方块应该检测到碰撞', () => {
      const board = game.getBoard();
      board[17][5] = 1;
      
      const piece = game.createPiece(0);
      piece.x = 5;
      piece.y = 17;
      
      expect(game.collision(piece)).toBe(true);
    });

    test('方块在空白区域不应该检测到碰撞', () => {
      const board = game.getBoard();
      board[19][5] = 1;
      
      const piece = game.createPiece(0);
      piece.x = 3;
      piece.y = 18;
      
      expect(game.collision(piece)).toBe(false);
    });
  });

  describe('方块移动', () => {
    test('应该能够向左移动方块', () => {
      const piece = game.createPiece(0);
      game.currentPiece = piece;
      
      const moved = game.movePiece('left');
      expect(moved).toBe(true);
      expect(piece.x).toBe(2);
    });

    test('应该能够向右移动方块', () => {
      const piece = game.createPiece(0);
      game.currentPiece = piece;
      
      const moved = game.movePiece('right');
      expect(moved).toBe(true);
      expect(piece.x).toBe(4);
    });

    test('应该能够向下移动方块', () => {
      const piece = game.createPiece(0);
      game.currentPiece = piece;
      
      const moved = game.movePiece('down');
      expect(moved).toBe(true);
      expect(piece.y).toBe(1);
    });

    test('应该能够旋转方块', () => {
      const piece = game.createPiece(2);
      game.currentPiece = piece;
      
      const originalShape = JSON.parse(JSON.stringify(piece.shape));
      const rotated = game.movePiece('rotate');
      
      expect(rotated).toBe(true);
      expect(piece.shape).not.toEqual(originalShape);
    });

    test('碰撞时不应该移动方块', () => {
      const piece = game.createPiece(0);
      piece.x = 0;
      game.currentPiece = piece;
      
      const moved = game.movePiece('left');
      expect(moved).toBe(false);
      expect(piece.x).toBe(0);
    });

    test('没有当前方块时不应该移动', () => {
      const moved = game.movePiece('left');
      expect(moved).toBe(false);
    });

    test('暂停时不应该移动方块', () => {
      game.isPaused = true;
      game.currentPiece = game.createPiece(0);
      
      const moved = game.movePiece('left');
      expect(moved).toBe(false);
    });

    test('游戏结束时不应该移动方块', () => {
      game.isGameOver = true;
      game.currentPiece = game.createPiece(0);
      
      const moved = game.movePiece('left');
      expect(moved).toBe(false);
    });
  });

  describe('方块旋转', () => {
    test('I型方块应该能够旋转', () => {
      const piece = game.createPiece(0);
      const originalShape = [[1, 1, 1, 1]];
      
      game.rotatePiece(piece);
      expect(piece.shape).not.toEqual(originalShape);
    });

    test('O型方块旋转后应该保持不变', () => {
      const piece = game.createPiece(1);
      const originalShape = JSON.parse(JSON.stringify(piece.shape));
      
      game.rotatePiece(piece);
      expect(piece.shape).toEqual(originalShape);
    });

    test('旋转导致碰撞时应该恢复原状', () => {
      const piece = game.createPiece(0);
      piece.x = 10;
      
      const originalShape = JSON.parse(JSON.stringify(piece.shape));
      game.rotatePiece(piece);
      
      expect(piece.shape).toEqual(originalShape);
    });
  });

  describe('行消除', () => {
    test('应该消除满行', () => {
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[19][col] = 1;
      }
      
      const linesCleared = game.clearLines();
      expect(linesCleared).toBe(1);
      expect(board[19][0]).toBe(0);
    });

    test('不应该消除不完整的行', () => {
      const board = game.getBoard();
      for (let col = 0; col < 9; col++) {
        board[19][col] = 1;
      }
      
      const linesCleared = game.clearLines();
      expect(linesCleared).toBe(0);
    });

    test('应该消除多行', () => {
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[18][col] = 1;
        board[19][col] = 1;
      }
      
      const linesCleared = game.clearLines();
      expect(linesCleared).toBe(2);
    });

    test('消除一行应该增加100分', () => {
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[19][col] = 1;
      }
      
      const initialScore = game.getScore();
      game.clearLines();
      const newScore = game.getScore();
      
      expect(newScore - initialScore).toBe(100);
    });

    test('消除两行应该增加200分', () => {
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[18][col] = 1;
        board[19][col] = 1;
      }
      
      const initialScore = game.getScore();
      game.clearLines();
      const newScore = game.getScore();
      
      expect(newScore - initialScore).toBe(200);
    });

    test('等级2时消除一行应该增加200分', () => {
      game.level = 2;
      const board = game.getBoard();
      for (let col = 0; col < 10; col++) {
        board[19][col] = 1;
      }
      
      const initialScore = game.getScore();
      game.clearLines();
      const newScore = game.getScore();
      
      expect(newScore - initialScore).toBe(200);
    });
  });

  describe('游戏状态', () => {
    test('应该能够暂停和恢复游戏', () => {
      const paused = game.togglePause();
      expect(paused).toBe(true);
      expect(game.isPaused).toBe(true);
      
      const resumed = game.togglePause();
      expect(resumed).toBe(false);
      expect(game.isPaused).toBe(false);
    });

    test('开始游戏应该重置所有状态', () => {
      game.score = 1000;
      game.level = 3;
      game.isGameOver = true;
      game.isPaused = true;
      
      game.startGame();
      
      expect(game.getScore()).toBe(0);
      expect(game.getLevel()).toBe(1);
      expect(game.isGameOverState()).toBe(false);
      expect(game.isPaused).toBe(false);
    });
  });

  describe('游戏更新', () => {
    test('方块应该自动下落', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      const initialY = piece.y;
      
      game.gameUpdate();
      const newY = game.getCurrentPiece().y;
      
      expect(newY).toBe(initialY + 1);
    });

    test('落地时应该锁定方块到游戏板', () => {
      game.createBoard();
      const piece = game.createPiece(0);
      piece.x = 3;
      piece.y = 19;
      game.currentPiece = piece;
      
      game.gameUpdate();
      const board = game.getBoard();
      
      expect(board[19][3]).not.toBe(0);
    });

    test('新方块应该在锁定后生成', () => {
      game.createBoard();
      const piece = game.createPiece(0);
      piece.x = 3;
      piece.y = 19;
      game.currentPiece = piece;
      
      game.gameUpdate();
      const newPiece = game.getCurrentPiece();
      
      expect(newPiece.y).toBe(0);
    });

    test('游戏结束时应该返回false', () => {
      game.createBoard();
      
      const bottomPiece = game.createPiece(1);
      bottomPiece.x = 4;
      bottomPiece.y = 18;
      game.mergePiece(bottomPiece);
      
      game.currentPiece = game.createPiece();
      game.gameUpdate();
      
      const piece2 = game.createPiece(1);
      piece2.x = 4;
      piece2.y = 16;
      game.mergePiece(piece2);
      
      const piece3 = game.createPiece(1);
      piece3.x = 4;
      piece3.y = 14;
      game.mergePiece(piece3);
      
      const piece4 = game.createPiece(1);
      piece4.x = 4;
      piece4.y = 12;
      game.mergePiece(piece4);
      
      const piece5 = game.createPiece(1);
      piece5.x = 4;
      piece5.y = 10;
      game.mergePiece(piece5);
      
      const piece6 = game.createPiece(1);
      piece6.x = 4;
      piece6.y = 8;
      game.mergePiece(piece6);
      
      const piece7 = game.createPiece(1);
      piece7.x = 4;
      piece7.y = 6;
      game.mergePiece(piece7);
      
      const piece8 = game.createPiece(1);
      piece8.x = 4;
      piece8.y = 4;
      game.mergePiece(piece8);
      
      const piece9 = game.createPiece(1);
      piece9.x = 4;
      piece9.y = 2;
      game.mergePiece(piece9);
      
      const piece10 = game.createPiece(1);
      piece10.x = 4;
      piece10.y = 0;
      game.mergePiece(piece10);
      
      game.currentPiece = game.createPiece();
      
      const result = game.gameUpdate();
      
      expect(result).toBe(false);
      expect(game.isGameOverState()).toBe(true);
    });

    test('暂停时不应该更新游戏', () => {
      game.startGame();
      const piece = game.getCurrentPiece();
      const initialY = piece.y;
      
      game.togglePause();
      game.gameUpdate();
      const newY = game.getCurrentPiece().y;
      
      expect(newY).toBe(initialY);
    });
  });
});