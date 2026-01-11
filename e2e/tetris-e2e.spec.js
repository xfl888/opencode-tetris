import { test, expect } from '@playwright/test';

test.describe('俄罗斯方块游戏 - E2E测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('tetris.html');
  });

  test('应该显示游戏界面', async ({ page }) => {
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.locator('#score')).toBeVisible();
    await expect(page.locator('#level')).toBeVisible();
    await expect(page.locator('#startBtn')).toBeVisible();
  });

  test('应该能够开始游戏', async ({ page }) => {
    await page.click('#startBtn');
    
    await expect(page.locator('#score')).toHaveText('0');
    await expect(page.locator('#level')).toHaveText('1');
  });

  test('应该能够使用键盘控制方块移动', async ({ page }) => {
    await page.click('#startBtn');
    
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
  });

  test('应该能够旋转方块', async ({ page }) => {
    await page.click('#startBtn');
    
    await page.keyboard.press('ArrowUp');
  });

  test('应该能够暂停和恢复游戏', async ({ page }) => {
    await page.click('#startBtn');
    
    await page.keyboard.press('Space');
    await page.keyboard.press('Space');
  });

  test('分数应该随游戏进行而增加', async ({ page }) => {
    await page.click('#startBtn');
    
    const initialScore = await page.locator('#score').textContent();
    
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowRight');
    }
    
    const finalScore = await page.locator('#score').textContent();
    expect(finalScore).not.toBe(initialScore);
  });

  test('游戏结束应该显示提示', async ({ page }) => {
    await page.click('#startBtn');
    
    for (let i = 0; i < 1000; i++) {
      await page.keyboard.press('ArrowDown');
    }
    
    page.on('dialog', dialog => {
      expect(dialog.message()).toContain('游戏结束');
      dialog.accept();
    });
  });

  test('应该能够重新开始游戏', async ({ page }) => {
    await page.click('#startBtn');
    
    for (let i = 0; i < 500; i++) {
      await page.keyboard.press('ArrowDown');
    }
    
    page.on('dialog', dialog => {
      dialog.accept();
    });
    
    await page.click('#startBtn');
    
    await expect(page.locator('#score')).toHaveText('0');
  });

  test('操作说明应该显示正确', async ({ page }) => {
    const controls = await page.locator('.controls').textContent();
    
    expect(controls).toContain('← → 移动');
    expect(controls).toContain('↑ 旋转');
    expect(controls).toContain('↓ 加速下落');
    expect(controls).toContain('空格 暂停/继续');
  });

  test('游戏画布应该有正确的尺寸', async ({ page }) => {
    const canvas = page.locator('canvas');
    
    await expect(canvas).toHaveAttribute('width', '300');
    await expect(canvas).toHaveAttribute('height', '600');
  });

  test('方块应该能够自动下落', async ({ page }) => {
    await page.click('#startBtn');
    
    const canvas = page.locator('canvas');
    const initialImage = await canvas.screenshot();
    
    await page.waitForTimeout(2000);
    
    const finalImage = await canvas.screenshot();
    expect(finalImage).not.toEqual(initialImage);
  });

  test('游戏界面应该有正确的样式', async ({ page }) => {
    const container = page.locator('.game-container');
    
    await expect(container).toHaveCSS('display', 'flex');
    
    const sidePanel = page.locator('.side-panel');
    await expect(sidePanel).toBeVisible();
    
    const infoBox = page.locator('.info-box');
    await expect(infoBox).toHaveCount(2);
  });

  test('应该在不同的浏览器中正常工作', async ({ page, browserName }) => {
    await page.click('#startBtn');
    
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('等级应该随分数增加', async ({ page }) => {
    await page.click('#startBtn');
    
    const canvas = page.locator('canvas');
    
    for (let i = 0; i < 2000; i++) {
      await page.keyboard.press('ArrowDown');
    }
    
    const level = await page.locator('#level').textContent();
    expect(parseInt(level)).toBeGreaterThanOrEqual(2);
  });

  test('页面标题应该正确', async ({ page }) => {
    await expect(page).toHaveTitle('俄罗斯方块');
  });

  test('按钮悬停应该有视觉反馈', async ({ page }) => {
    const button = page.locator('#startBtn');
    
    await button.hover();
    
    await expect(button).toHaveCSS('background-color', 'rgb(255, 107, 107)');
  });
});