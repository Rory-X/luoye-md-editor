import { test, expect } from '@playwright/test';

test.describe('Markdown Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('textarea').waitFor({ state: 'visible' });
  });

  test('should load the editor page', async ({ page }) => {
    await expect(page).toHaveTitle(/Mini Luoye MD/);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('.markdown-body')).toBeVisible();
  });

  test('should show real-time preview', async ({ page }) => {
    const textarea = page.locator('textarea');
    const preview = page.locator('.markdown-body');

    await textarea.fill('# Test Heading');
    await expect(preview.locator('h1')).toHaveText('Test Heading');
  });

  test('should render bold text in preview', async ({ page }) => {
    const textarea = page.locator('textarea');
    const preview = page.locator('.markdown-body');

    await textarea.fill('**bold text**');
    await expect(preview.getByText('bold text')).toBeVisible();
    await expect(preview.locator('strong', { hasText: 'bold text' })).toBeVisible();
  });

  test('should render italic text in preview', async ({ page }) => {
    const textarea = page.locator('textarea');
    const preview = page.locator('.markdown-body');

    await textarea.fill('*italic text*');
    await expect(preview.locator('em', { hasText: 'italic text' })).toBeVisible();
  });

  test('should render a list', async ({ page }) => {
    const textarea = page.locator('textarea');
    const preview = page.locator('.markdown-body');

    await textarea.fill('- item 1\n- item 2\n- item 3');
    await expect(preview.locator('li')).toHaveCount(3);
  });

  test('should render a table', async ({ page }) => {
    const textarea = page.locator('textarea');
    const preview = page.locator('.markdown-body');

    await textarea.fill('| H1 | H2 |\n| --- | --- |\n| A | B |');
    await expect(preview.locator('table')).toBeVisible();
    await expect(preview.locator('th')).toHaveCount(2);
    await expect(preview.locator('td')).toHaveCount(2);
  });

  test('should have toolbar buttons', async ({ page }) => {
    const toolbar = page.locator('header');
    await expect(toolbar.locator('button')).not.toHaveCount(0);
  });

  test('toolbar bold button should insert bold syntax', async ({ page }) => {
    const textarea = page.locator('textarea');
    await textarea.fill('');
    await textarea.focus();

    const boldBtn = page.locator('button[aria-label*="加粗"]');
    await boldBtn.click();

    const value = await textarea.inputValue();
    expect(value).toContain('**');
  });

  test('should toggle theme', async ({ page }) => {
    const themeBtn = page.locator('button[aria-label="切换主题"]');
    await themeBtn.click();

    const isDark = await page.locator('html').evaluate((el) => el.classList.contains('dark'));
    expect(isDark).toBe(true);
  });
});
