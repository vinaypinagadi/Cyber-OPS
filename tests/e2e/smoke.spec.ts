import { expect, test } from '@playwright/test';

const LESSONS = [
  {
    route: '/tools/nmap/host-discovery',
    title: 'Nmap: Host Discovery',
    isTool: true,
    scene4Title: 'Scanning Ports: Open, Closed, Filtered',
  },
  {
    route: '/tools/wireshark/tcp-handshake-and-dns',
    title: 'Wireshark: TCP Handshake and DNS',
    isTool: true,
    scene4Title: 'TCP 3-Way Handshake & Suspicious Lookup',
  },
  {
    route: '/security-foundations/cia-triad',
    title: 'The CIA Triad',
    isTool: false,
    scene4Title: 'When Confidentiality or Integrity Is Tested',
  },
];

async function skipPreloader(page: import('@playwright/test').Page) {
  const skipBtn = page.getByTestId('cyber-preloader').getByRole('button', { name: 'Skip' });
  if (await skipBtn.isVisible().catch(() => false)) {
    await skipBtn.click();
  }
  await expect(page.getByTestId('cyber-preloader')).toBeHidden();
}

test.describe('CyberOPS Local-First Platform Smoke Suite', () => {
  test('renders 2.5s binary preloader, 14-module map, /design, /glossary, and zero CDN calls', async ({
    page,
  }) => {
    const errors: string[] = [];
    const externalRequests: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('http') && !url.startsWith('http://127.0.0.1:3101')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/');
    const preloader = page.getByTestId('cyber-preloader');
    await expect(preloader).toBeVisible();
    await expect(preloader.getByText(/ORBIT BANK LAB/i)).toBeVisible();
    await expect(preloader.getByText(/14 Modules · 106 Lessons/i)).toBeVisible();
    await expect(preloader.getByText(/Powered by Beyond Binary/i)).toBeVisible();
    // Wait for automatic ~2.5s dismissal
    await expect(preloader).toBeHidden({ timeout: 5000 });

    await expect(
      page.getByRole('heading', { name: /CyberOPS: Interactive Cybersecurity Course/i }),
    ).toBeVisible();
    // Verify the Beyond Binary logo appears strictly once, inside SiteHeader
    await expect(page.locator('img[alt="Beyond Binary"]')).toHaveCount(1);
    await expect(page.locator('header img[alt="Beyond Binary"]')).toBeVisible();
    await expect(page.getByText('14-Module Curriculum Map')).toBeVisible();
    await expect(page.getByText('Module 14')).toBeVisible();

    // Verify Module 1 (Linux Fundamentals) has all 10/10 lessons authored (no empty state)
    await page.getByRole('link', { name: /Linux Fundamentals/i }).click();
    await expect(page.getByRole('heading', { name: 'Linux Fundamentals' })).toBeVisible();
    await expect(page.getByText('10 / 10 lessons authored')).toBeVisible();
    await expect(page.getByRole('link', { name: /Linux: Filesystem Layout/i })).toBeVisible();

    // Navigate back and verify Module 5 (Tools) has 15/15
    await page.goto('/modules/tools');
    await skipPreloader(page);
    await expect(page.getByRole('heading', { name: 'The Tool Track' })).toBeVisible();
    await expect(page.getByText('15 / 15 lessons authored')).toBeVisible();
    await expect(page.getByRole('link', { name: /Nmap: Host Discovery/i })).toBeVisible();

    // Global Search modal (Ctrl+K / button)
    await page.getByRole('button', { name: /Search lessons, glossary, and commands/i }).click();
    const searchInput = page.getByRole('searchbox', { name: 'Search query' });
    await searchInput.fill('nmap -sn');
    await expect(page.getByText('nmap -sn 192.168.56.0/24').first()).toBeVisible();
    await page.getByRole('button', { name: 'Close search' }).click();

    // Glossary & Design System + Dark/Light toggle
    await page.goto('/glossary');
    await skipPreloader(page);
    await expect(page.getByRole('heading', { name: 'Cybersecurity Glossary' })).toBeVisible();

    await page.goto('/design');
    await skipPreloader(page);
    await expect(
      page.getByRole('heading', { name: /CyberOPS Visual Design System/i }),
    ).toBeVisible();

    const themeButton = page.getByRole('button', { name: /Switch to (dark|light) mode/i });
    await themeButton.click();
    const themeAttr = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme'),
    );
    expect(themeAttr === 'dark' || themeAttr === 'light').toBeTruthy();

    expect(errors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('cheat sheets library, command copy, and IndexedDB no-login progress page work cleanly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/cheatsheets');
    await skipPreloader(page);
    await expect(page.getByRole('heading', { name: 'CyberOPS Cheat Sheet Library' })).toBeVisible();
    await page.getByRole('link', { name: 'Nmap Cheat Sheet' }).click();
    await expect(page.getByRole('heading', { name: 'Nmap Cheat Sheet' })).toBeVisible();
    await expect(page.getByText(/Authorised lab warning:/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Copy command: nmap -sn 192\.168\.56\.0\/24/i }),
    ).toBeVisible();

    // No-login IndexedDB Progress & Backup page
    await page.goto('/progress');
    await skipPreloader(page);
    await expect(page.getByRole('heading', { name: /Local Progress \(No Login/i })).toBeVisible();
    await expect(page.getByText('IndexedDB Active')).toBeVisible();

    expect(errors).toEqual([]);
  });

  for (const lesson of LESSONS) {
    test(`lesson player works end-to-end for ${lesson.title}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));

      await page.goto(lesson.route);
      await skipPreloader(page);

      if (lesson.isTool) {
        const modalButton = page.getByRole('button', { name: /I Understand — Enter Lab/i });
        await expect(modalButton).toBeVisible();
        await modalButton.click();
        await expect(modalButton).toBeHidden();
        await expect(page.getByRole('note', { name: /Authorised testing notice/i })).toBeVisible();
      }

      // Scene 1 header & Play/Pause
      await expect(page.getByText('Scene 1 of 8')).toBeVisible();
      await page.getByRole('button', { name: 'Play scene' }).click();
      await expect(page.getByRole('button', { name: 'Pause scene' })).toBeVisible();
      await page.getByRole('button', { name: 'Pause scene' }).click();
      await expect(page.getByRole('button', { name: 'Play scene' })).toBeVisible();

      // Next & Previous navigation
      await page.getByRole('button', { name: 'Next scene' }).click();
      await expect(page.getByText('Scene 2 of 8')).toBeVisible();
      await page.getByRole('button', { name: 'Previous scene' }).click();
      await expect(page.getByText('Scene 1 of 8')).toBeVisible();

      // Jump to Scene 4 via scene dot and toggle Defender View + Logs panel
      await page.getByRole('button', { name: /Scene 4:/i }).click();
      await expect(page.getByRole('heading', { name: lesson.scene4Title })).toBeVisible();

      await page.getByRole('tab', { name: /Defender View/i }).click();
      await expect(page.getByRole('tab', { name: /Defender View/i })).toHaveAttribute(
        'aria-selected',
        'true',
      );

      await page.getByRole('button', { name: /Telemetry & Security Logs/i }).click();
      await expect(
        page.getByRole('button', { name: /Telemetry & Security Logs/i }),
      ).toHaveAttribute('aria-expanded', 'true');

      // Jump to Recap scene 8 & submit quiz
      await page.getByRole('button', { name: /Scene 8:/i }).click();
      await expect(page.getByText('Scene 8 of 8')).toBeVisible();

      const fieldsets = page.locator('form fieldset');
      const count = await fieldsets.count();
      expect(count).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < count; i += 1) {
        await fieldsets.nth(i).locator('input[type="radio"]').first().check();
      }

      await page.getByRole('button', { name: 'Submit Quiz' }).click();
      await expect(page.getByRole('status')).toContainText(`/ ${count}`);
      await expect(page.getByRole('button', { name: 'Retake Quiz' })).toBeVisible();

      expect(errors).toEqual([]);
    });
  }
});
