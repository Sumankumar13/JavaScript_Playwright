const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://www.flipkart.com/';

test.describe('Flipkart E-commerce Website Tests', () => {

  test.beforeEach(async ({ page }) => {
    console.log("\n🌍 Opening Flipkart...");
    await page.goto(BASE_URL);

    // 🔥 Close login popup if appears
    const popupClose = page.locator('button._2KpZ6l._2doB4z, span:has-text("✕")');
    try {
      if (await popupClose.isVisible({ timeout: 2000 })) {
        await popupClose.click();
        console.log("✔️ Login popup closed");
      }
    } catch {
      console.log("ℹ️ No login popup");
    }
  });

  test('TC03: Open product, select options & add to cart', async ({ page, context }) => {
    const searchQuery = 'samsung s24 ultra';

    /************ 🔍 SEARCH ************/
    await page.locator('input[name="q"]').fill(searchQuery);
    await page.keyboard.press('Enter');
    console.log(`🔎 Searching: ${searchQuery}`);

    /************ 🛍️ CLICK FIRST PRODUCT ************/
    const firstProduct = page.locator('div[data-id] a').first();
    await firstProduct.waitFor({ state: 'visible', timeout: 10000 });

    const [newPage] = await Promise.all([
      context.waitForEvent('page'), 
      firstProduct.click()
    ]);

    await newPage.waitForLoadState('networkidle');
    await expect(newPage).toHaveURL(/\/p\//);

    const productTitle = await newPage.locator('span.B_NuCI, h1').textContent();
    console.log(`📦 Product Opened: ${productTitle.trim()}`);


    /************ 🎨 COLOR SELECTION ************/
    console.log("🎨 Checking colors...");
    const colorOption = newPage.locator("//li//a[contains(@class,'_1fGeJ5')]");
    if (await colorOption.first().isVisible().catch(() => false)) {
      await colorOption.first().click({ force: true });
      console.log("✔️ Color selected");
      await newPage.waitForTimeout(1500);
    } else {
      console.log("⚠️ No color selection needed");
    }


    /************ 💾 STORAGE SELECTION ************/
    console.log("💾 Checking storage options...");
    const storageOption = newPage.locator("//a[contains(text(),'128') or contains(text(),'256') or contains(text(),'512')]");
    if (await storageOption.first().isVisible().catch(() => false)) {
      await storageOption.first().scrollIntoViewIfNeeded();
      await storageOption.first().click({ force: true });
      console.log("✔️ Storage selected");
      await newPage.waitForTimeout(1500);
    } else {
      console.log("⚠️ Storage selection not required or not available");
    }


    /************ 🛒 ADD TO CART ************/
    console.log("🛒 Looking for 'Add to Cart'...");
    const addToCartBtn = newPage.locator(
      "button._2KpZ6l._2U9uOA._3v1-ww, button:has-text('ADD TO CART'), button:has-text('Add to cart')"
    );

    if (await addToCartBtn.first().isVisible().catch(() => false)) {
      await addToCartBtn.first().scrollIntoViewIfNeeded();
      await addToCartBtn.first().click({ force: true });
      console.log("🎉 Added to cart successfully!");
    } else {
      console.log("❌ Add to Cart not available — might be OUT OF STOCK!");
      await newPage.screenshot({ path: 'no-add-cart.png', fullPage: true });
      throw new Error("Add to Cart button not found");
    }

    await newPage.waitForLoadState("networkidle");

    /************ 📦 CART VERIFICATION ************/
    await expect(newPage).toHaveURL(/cart/);
    console.log("🛍️ Cart page opened → Product added 🎯");

  });

});
