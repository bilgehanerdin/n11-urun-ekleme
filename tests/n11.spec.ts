import { test, expect, type Page } from '@playwright/test';

/**
 * Kaynak: test-senaryolari.md, "1. Arama (ARM)" bölümündeki ARM-01, ARM-02 ve ARM-03 senaryoları.
 *
 * n11 arayüzü hakkında notlar (2026-11-26 tarihinde incelendi):
 * - Başlıktaki arama kutusu (.searchBox input) tıklanınca bir arama katmanı açılıyor.
 *   Asıl yazılan alan bu katmandaki form.searchForm input.
 * - Ayrı bir "Ara" butonu yok. "Ara butonu" adımı, katmandaki büyüteç ikonuyla
 *   (.new-search-icon) karşılanıyor.
 * - Çerez bildirimindeki "Tümünü Kabul Et" butonuna basılınca sayfa yeniden yükleniyor.
 */

const SEL = {
  headerSearchBox: '.searchBox input',
  overlayInput: 'form.searchForm input[type="text"]',
  overlaySearchIcon: 'form.searchForm .new-search-icon',
  resultTitle: 'h1.search-title',
  resultInfo: '.resultAttributes',
  productItem: 'a.product-item',
  productTitle: 'a.product-item .product-item-title',
} as const;

async function openHomeAndAcceptCookies(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const acceptBtn = page.getByText('Tümünü Kabul Et', { exact: true }).first();
  const bannerShown = await acceptBtn
    .waitFor({ state: 'visible', timeout: 10_000 })
    .then(() => true)
    .catch(() => false);

  if (bannerShown) {
    // Kabul sonrası sayfa yeniden yükleniyor; yeniden yükleme bitmeden işlem yapılmamalı.
    const reloaded = page
      .waitForEvent('framenavigated', { predicate: (f) => f === page.mainFrame(), timeout: 10_000 })
      .catch(() => null);
    await acceptBtn.click();
    await reloaded;
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByText('Tümünü Kabul Et', { exact: true }).first()).toBeHidden();
  }

  await expect(page.locator(SEL.headerSearchBox)).toBeVisible();
}

async function typeSearchTerm(page: Page, term: string): Promise<void> {
  await page.locator(SEL.headerSearchBox).click();
  const input = page.locator(SEL.overlayInput);
  await expect(input).toBeVisible();
  // Alan tuş olaylarını dinliyor (otomatik tamamlama), bu yüzden fill yerine gerçek tuşlama kullanılıyor.
  await input.pressSequentially(term, { delay: 50 });
  await expect(input).toHaveValue(term);
}

async function submitWithIcon(page: Page): Promise<void> {
  await Promise.all([
    page.waitForURL(/\/arama\?q=/),
    page.locator(SEL.overlaySearchIcon).click(),
  ]);
}

async function submitWithEnter(page: Page): Promise<void> {
  await Promise.all([
    page.waitForURL(/\/arama\?q=/),
    page.locator(SEL.overlayInput).press('Enter'),
  ]);
}

async function expectSearchResultsPage(page: Page, term: string): Promise<void> {
  const url = new URL(page.url());
  expect(url.pathname).toBe('/arama');
  expect(url.searchParams.get('q')).toBe(term);

  await expect(page.locator(SEL.resultTitle)).toHaveText(new RegExp(`^\\s*${escapeRegExp(term)}\\s*$`, 'i'));
  await expect(page.locator(SEL.resultInfo).first()).toContainText('sonuçları listeledik');
  await expect(page.locator(SEL.productItem).first()).toBeVisible();
  expect(await page.locator(SEL.productItem).count()).toBeGreaterThan(0);

  // Aramadan sonra kutuda "laptop | 1.109.685 ürün" biçiminde terim ve sonuç sayısı görünüyor.
  await expect(page.locator(SEL.headerSearchBox)).toHaveValue(
    new RegExp(`^${escapeRegExp(term)}\\s*\\|\\s*[\\d.]+\\s*ürün$`, 'i'),
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test.describe('Arama (ARM)', () => {
  test.beforeEach(async ({ page }) => {
    await openHomeAndAcceptCookies(page);
  });

  test('ARM-01 [Pozitif] geçerli kelime büyüteç ikonuyla aranınca sonuç sayfası açılır', async ({ page }) => {
    await typeSearchTerm(page, 'laptop');
    await submitWithIcon(page);

    await expectSearchResultsPage(page, 'laptop');
    // Not: "Ürün adları aranan kelimeyle ilgilidir" beklentisi kelime eşleşmesiyle doğrulanamıyor.
    // Sonuç başlıkları genelde "laptop" kelimesini içermiyor (ör. "Lenovo Ideapad Slim 3 ..."),
    // bu yüzden ilgililik kontrolü bu testin kapsamında değil.
  });

  test('ARM-02 [Pozitif] Enter ile arama, ikonla aramayla aynı URL ve sonucu verir', async ({ page }) => {
    // Referans: ikonla arama (ARM-01 yolu)
    await typeSearchTerm(page, 'laptop');
    await submitWithIcon(page);
    await expectSearchResultsPage(page, 'laptop');
    const iconUrl = page.url();
    const iconHeading = (await page.locator(SEL.resultTitle).innerText()).trim();

    // Enter ile arama
    await openHomeAndAcceptCookies(page);
    await typeSearchTerm(page, 'laptop');
    await submitWithEnter(page);
    await expectSearchResultsPage(page, 'laptop');

    expect(page.url()).toBe(iconUrl);
    // Başlıkta sondaki boşluk var ("laptop "), bu yüzden kırpılmış metinler karşılaştırılıyor.
    expect((await page.locator(SEL.resultTitle).innerText()).trim()).toBe(iconHeading);
  });

  test('ARM-03 [Pozitif] marka ve model ile aramada ilk sonuçlar ilgili ürünlerdir', async ({ page }) => {
    await typeSearchTerm(page, 'iphone 15');
    await submitWithIcon(page);

    await expectSearchResultsPage(page, 'iphone 15');

    const titles = (await page.locator(SEL.productTitle).allInnerTexts()).map((t) => t.trim());
    expect(titles.length).toBeGreaterThanOrEqual(5);

    // En üstteki sonuç iPhone 15 olmalı.
    expect(titles[0]).toMatch(/iphone\s*15/i);
    // İlk 5 sonucun hepsi iPhone olmalı. 2026-11-26 incelemesinde 3–6. sonuçlar
    // iPhone 13/14 idi, bu yüzden "hepsi iPhone 15" kontrolü yapılmıyor.
    for (const t of titles.slice(0, 5)) {
      expect(t).toMatch(/iphone/i);
    }
  });
});
