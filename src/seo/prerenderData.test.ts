import { describe, expect, it, vi } from 'vitest';
import { metaTags } from './productMeta';
import { listProductPages } from './prerenderData';

vi.mock('../services/catalogService', () => ({
  getCatalogSearchProducts: () => [
    {
      id: '42',
      name: 'Rum & Cola "Zero" <1L>',
      brand: 'Barão & Filhos',
      description: 'Doce & seco',
      price: 'US$ 9,90 info',
      inStock: true,
    },
  ],
}));

describe('listProductPages escaping', () => {
  const [page] = listProductPages('https://x.com');

  it('keeps meta raw so metaTags escapes it exactly once', () => {
    expect(page.meta.title).toBe('Rum & Cola "Zero" <1L> | New York Freeshop');
    const html = metaTags(page.meta);
    const ogTitle = 'Rum &amp; Cola &quot;Zero&quot; &lt;1L&gt; | New York Freeshop';
    expect(html).toContain(`property="og:title" content="${ogTitle}"`);
    expect(html).toContain(`name="twitter:title" content="${ogTitle}"`);
    expect(html).toContain('content="Doce &amp; seco"');
    expect(html).not.toContain('&amp;amp;');
    expect(html).not.toContain('&amp;quot;');
  });

  it('escapes the body fields once', () => {
    expect(page.name).toBe('Rum &amp; Cola &quot;Zero&quot; &lt;1L&gt;');
    expect(page.brand).toBe('Barão &amp; Filhos');
    expect(page.price).toBe('US$ 9,90');
  });
});
