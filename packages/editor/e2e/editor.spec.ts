import { test, expect } from '@playwright/test';

test.describe('Markdown Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the editor page', async ({ page }) => {
    await expect(page).toHaveTitle(/Mini Luoye MD/);
    await expect(page.locator('.toolbar')).toBeVisible();
    await expect(page.locator('.editor-textarea')).toBeVisible();
    await expect(page.locator('.preview-content')).toBeVisible();
  });

  test('should show real-time preview', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    const preview = page.locator('.preview-content');

    await textarea.fill('# Test Heading');
    await expect(preview.locator('h1')).toHaveText('Test Heading');
  });

  test('should render bold text in preview', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    const preview = page.locator('.preview-content');

    await textarea.fill('**bold text**');
    await expect(preview.locator('strong')).toHaveText('bold text');
  });

  test('should render italic text in preview', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    const preview = page.locator('.preview-content');

    await textarea.fill('*italic text*');
    await expect(preview.locator('em')).toHaveText('italic text');
  });

  test('should render a list', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    const preview = page.locator('.preview-content');

    await textarea.fill('- item 1\n- item 2\n- item 3');
    const items = preview.locator('li');
    await expect(items).toHaveCount(3);
  });

  test('should render a table', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    const preview = page.locator('.preview-content');

    await textarea.fill('| H1 | H2 |\n| --- | --- |\n| A | B |');
    await expect(preview.locator('table')).toBeVisible();
    await expect(preview.locator('th')).toHaveCount(2);
    await expect(preview.locator('td')).toHaveCount(2);
  });

  test('should have toolbar buttons', async ({ page }) => {
    const toolbar = page.locator('.toolbar');
    await expect(toolbar.locator('.toolbar-btn')).not.toHaveCount(0);
  });

  test('toolbar bold button should insert bold syntax', async ({ page }) => {
    const textarea = page.locator('.editor-textarea');
    await textarea.fill('');
    await textarea.focus();

    const boldBtn = page.locator('.toolbar-btn', { hasText: 'B' }).first();
    await boldBtn.click();

    const value = await textarea.inputValue();
    expect(value).toContain('**');
  });

  test('should toggle theme', async ({ page }) => {
    const themeBtn = page.locator('.toolbar-btn', { hasText: /🌙|☀️/ });
    await themeBtn.click();

    const theme = await page.locator('[data-theme]').first().getAttribute('data-theme');
    expect(['light', 'dark']).toContain(theme);
  });
});
