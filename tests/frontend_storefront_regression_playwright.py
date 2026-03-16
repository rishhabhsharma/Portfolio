"""Frontend regression flow for ArcLoom storefront pages and CTA interactions."""


async def run_storefront_regression(page):
    await page.set_viewport_size({"width": 1920, "height": 1080})

    await page.wait_for_selector('[data-testid="home-page"]', timeout=15000)
    await page.wait_for_selector('[data-testid="hero-section"]', timeout=10000)
    await page.wait_for_selector('[data-testid="featured-products-section"]', timeout=12000)

    await page.click('[data-testid="nav-link-collections"]', force=True)
    await page.wait_for_url('**/collections**', timeout=15000)
    await page.wait_for_selector('[data-testid="shop-products-grid"]', timeout=12000)

    await page.click('[data-testid="category-filter-sarees"]', force=True)
    await page.wait_for_timeout(700)
    await page.click('[data-testid="occasion-filter-wedding"]', force=True)
    await page.wait_for_timeout(700)

    await page.locator('[data-testid^="product-image-link-"]').first.click(force=True)
    await page.wait_for_url('**/product/**', timeout=15000)
    await page.wait_for_selector('[data-testid="product-whatsapp-inquiry-link"]', timeout=10000)
    await page.wait_for_selector('[data-testid="product-instagram-dm-link"]', timeout=10000)

    await page.click('[data-testid="nav-link-contact"]', force=True)
    await page.wait_for_url('**/contact**', timeout=15000)
    await page.fill('[data-testid="contact-input-name"]', 'Test Royal Client')
    await page.fill('[data-testid="contact-input-email"]', 'royal.client@example.com')
    await page.fill('[data-testid="contact-input-message"]', 'Need bridal consultation for heritage maroon set.')
    await page.click('[data-testid="contact-submit-button"]', force=True)
    await page.wait_for_timeout(700)

    await page.click('[data-testid="nav-link-home"]', force=True)
    await page.wait_for_url('**/', timeout=15000)
    await page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
    await page.wait_for_timeout(900)
    await page.fill('[data-testid="footer-subscribe-email-input"]', 'newsletter@example.com')
    await page.click('[data-testid="footer-subscribe-button"]', force=True)
    await page.wait_for_timeout(700)