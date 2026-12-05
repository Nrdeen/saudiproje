import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  listingMatchesSearchQuery,
  normalizeArabicSearchText,
  tokenVariantsForArabicSearch,
} from '../../src/lib/listing-search';
import { executeSiteSearch } from '../../server/siteSearch';

test('Arabic search normalization converts Arabic-Indic digits, strips punctuation, and derives الـ stems', () => {
  assert.equal(normalizeArabicSearchText('خروف نعيمي، ٤٥ كجم!'), 'خروف نعيمي 45 كجم');
  assert.deepEqual(tokenVariantsForArabicSearch('النعيمي'), ['النعيمي', 'نعيمي']);
  assert.deepEqual(tokenVariantsForArabicSearch('الرياض'), ['الرياض', 'رياض']);
  assert.deepEqual(tokenVariantsForArabicSearch('حر'), ['حر']);
});

test('listingMatchesSearchQuery handles definite article, bilingual terms, sex aliases, and attributes', () => {
  const ctx = {
    breeds: [{ id: 'b1', name: 'نعيمي' }],
    categories: [
      { id: 'c1', name: 'الأغنام' },
      { id: 's1', name: 'ذبائح' },
    ],
    regions: [{ id: 'r1', name: 'منطقة الرياض' }],
    sellers: [
      {
        userId: 'u1',
        displayName: 'مراح الأصايل',
        city: 'الخرج',
        specialty: 'تربية الأغنام النعيمية',
        verificationStatus: 'Verified',
      },
    ],
  };

  const listing = {
    id: 'lst_101',
    sellerId: 'u1',
    categoryId: 'c1',
    subCategoryId: 's1',
    breedId: 'b1',
    regionId: 'r1',
    city: 'الرياض',
    title: 'طليان نعيمي جذعان سمان',
    description: 'تربية برية، عمر ٧ أشهر، جاهزة للولائم',
    sex: 'ذكر',
    vaccinated: true,
    isNegotiable: true,
    allowPriceOffers: true,
    isFeatured: false,
  };

  assert.equal(listingMatchesSearchQuery(listing, 'النعيمي الرياض', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, '7 أشهر', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, 'Naimi Riyadh', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, 'محصن تفاوض', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, 'ذكر الخرج', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, 'lst_101', ctx), true);
  assert.equal(listingMatchesSearchQuery(listing, 'حري جدة', ctx), false);
});

test('executeSiteSearch searches listings, breeders, catalog, occasions, tools, articles & FAQs safely', () => {
  const baseData = {
    viewer: null,
    categories: [
      { id: 'cat_sheep', name: 'الأغنام', parentId: null, description: 'عروض الأغنام' },
    ],
    breeds: [
      { id: 'br_naimi', name: 'نعيمي', categoryId: 'cat_sheep', origin: 'نجد والشمال' },
    ],
    regions: [{ id: 'reg_riyadh', name: 'منطقة الرياض', parentId: null }],
    sellers: [
      {
        userId: 's_active',
        displayName: 'مراح النعيميات',
        city: 'الرياض',
        regionId: 'reg_riyadh',
        specialty: 'تربية الأغنام النعيمية',
        verificationStatus: 'Verified',
        totalSales: 24,
        rating: 4.9,
        phone: '0500000001',
      },
      {
        userId: 's_suspended',
        displayName: 'مراح موقوف النعيمي',
        city: 'الرياض',
        regionId: 'reg_riyadh',
        verificationStatus: 'Pending',
      },
    ],
    listings: [
      {
        id: 'lst_pub',
        sellerId: 's_active',
        categoryId: 'cat_sheep',
        breedId: 'br_naimi',
        regionId: 'reg_riyadh',
        city: 'الرياض',
        title: 'فحول نعيمي طيبة',
        priceAmount: 1450,
        quantity: 5,
        status: 'Published',
      },
      {
        id: 'lst_draft',
        sellerId: 's_active',
        categoryId: 'cat_sheep',
        breedId: 'br_naimi',
        regionId: 'reg_riyadh',
        city: 'الرياض',
        title: 'نعيمي مسودة سرية',
        priceAmount: 900,
        status: 'Draft',
      },
      {
        id: 'lst_susp',
        sellerId: 's_suspended',
        categoryId: 'cat_sheep',
        breedId: 'br_naimi',
        regionId: 'reg_riyadh',
        city: 'الرياض',
        title: 'نعيمي بائع موقوف',
        priceAmount: 800,
        status: 'Published',
      },
    ],
    articles: [
      { id: 'art_1', title: 'دليل اختيار النعيمي السمين', category: 'الأغنام', excerpt: 'نصائح المربين' },
    ],
    faqs: [
      { id: 'faq_1', question: 'كيف أشتري نعيمي موثق؟', answer: 'تصفح الإعلانات الموثقة' },
    ],
    isUserSuspended: (userId: string) => userId === 's_suspended',
  };

  const naimiRes = executeSiteSearch({ ...baseData, q: 'النعيمي' });
  assert.equal(naimiRes.counts.listings, 1);
  assert.equal(naimiRes.listings[0]?.id, 'lst_pub');
  assert.equal(naimiRes.counts.breeders, 1);
  assert.equal(naimiRes.breeders[0]?.userId, 's_active');
  assert.equal('phone' in (naimiRes.breeders[0] as any), false);
  assert.ok(naimiRes.catalog.some((c) => c.id === 'breed:br_naimi'));
  assert.ok(naimiRes.resources.some((r) => r.id === 'art:art_1'));
  assert.ok(naimiRes.resources.some((r) => r.id === 'faq:faq_1'));

  // Tool/Calculator search
  const calcRes = executeSiteSearch({ ...baseData, q: 'حاسبة الوزن' });
  assert.ok(calcRes.resources.some((r) => r.page === 'weights'));

  // Occasion search
  const occRes = executeSiteSearch({ ...baseData, q: 'العقيقة' });
  assert.ok(occRes.catalog.some((c) => c.occasionSlug === 'aqiqa'));

  // Pricing/Packages page search
  const pkgRes = executeSiteSearch({ ...baseData, q: 'باقاتنا' });
  assert.ok(pkgRes.resources.some((r) => r.page === 'pricing'));
});

test('Nav search overlay uses crisp white header surface and sub-page headers use unified warm surface color', () => {
  const cssSrc = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
  assert.match(cssSrc, /\.souq-search-overlay\s*\{[^}]*background:\s*var\(--nav-head\)/);

  const files = [
    'src/components/PricingView.tsx',
    'src/components/KnowledgePolicyViews.tsx',
    'src/components/ContactSection.tsx',
    'src/components/DynamicHeroBanner.tsx',
    'src/components/BreedsAndPricesView.tsx',
    'src/components/WeightsCalculatorView.tsx',
    'src/components/GestationCalculatorView.tsx',
  ];
  for (const rel of files) {
    const src = readFileSync(resolve(process.cwd(), rel), 'utf8');
    assert.ok(
      src.includes('bg-[var(--color-surface-warm)] dark:bg-[#17110C]'),
      `${rel} header banner should use PricingView warm surface color`
    );
  }
});
