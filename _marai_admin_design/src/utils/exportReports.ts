import * as XLSX from 'xlsx';
import {
  CategoryBreed,
  CommissionTransaction,
  ListingItem,
} from '../data/dashboardData';

export type ExportFormat = 'xlsx' | 'pdf' | 'csv' | 'json';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatStatusAr(status: ListingItem['status']): string {
  if (status === 'approved') return 'معتمد';
  if (status === 'pending') return 'بانتظار المراجعة';
  return 'مرفوض';
}

export function exportListingsCsv(listings: ListingItem[]) {
  const header = [
    'الرمز',
    'رمز السلالة',
    'عنوان الإعلان',
    'الفئة',
    'السلالة',
    'المربي',
    'المدينة',
    'السعر (ر.س)',
    'المشاهدات',
    'الحالة',
  ].join(',');

  const rows = listings
    .map((l) =>
      [
        l.id,
        l.pedigreeCode,
        `"${l.title.replace(/"/g, '""')}"`,
        l.category,
        l.breed,
        `"${l.seller.replace(/"/g, '""')}"`,
        l.city,
        l.price,
        l.views,
        formatStatusAr(l.status),
      ].join(',')
    )
    .join('\n');

  const blob = new Blob(['\uFEFF' + header + '\n' + rows], {
    type: 'text/csv;charset=utf-8;',
  });
  downloadBlob(blob, 'mirba-report.csv');
}

export function exportWorkbookXlsx(
  listings: ListingItem[],
  transactions: CommissionTransaction[],
  categories: CategoryBreed[],
  commissionRate: number
) {
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };

  const listingsSheetData = listings.map((l) => ({
    الرمز: l.id,
    'رمز السلالة': l.pedigreeCode,
    'عنوان الإعلان': l.title,
    الفئة: l.category,
    السلالة: l.breed,
    'فحل منتج': l.isSire ? 'نعم' : 'لا',
    'المربي / المرابط': l.seller,
    المدينة: l.city,
    'السعر (ر.س)': l.price,
    المشاهدات: l.views,
    الحالة: formatStatusAr(l.status),
    'تاريخ الإضافة': l.createdAt,
  }));
  const wsListings = XLSX.utils.json_to_sheet(listingsSheetData);
  wsListings['!cols'] = [
    { wch: 10 },
    { wch: 15 },
    { wch: 36 },
    { wch: 16 },
    { wch: 14 },
    { wch: 10 },
    { wch: 20 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsListings, 'الإعلانات');

  const commissionsSheetData = transactions.map((t) => ({
    'رقم العملية': t.id,
    'الإعلان / المبايعة': t.listingTitle,
    المربي: t.breederName,
    المدينة: t.city,
    'قيمة الصفقة (ر.س)': t.saleAmount,
    [`العمولة (${commissionRate}%)`]: t.commissionAmount,
    الحالة: t.status,
    التاريخ: t.date,
  }));
  const wsCommissions = XLSX.utils.json_to_sheet(commissionsSheetData);
  wsCommissions['!cols'] = [
    { wch: 12 },
    { wch: 32 },
    { wch: 20 },
    { wch: 14 },
    { wch: 18 },
    { wch: 16 },
    { wch: 18 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsCommissions, 'العمولات');

  const cityMap = new Map<string, { city: string; count: number; totalSar: number }>();
  listings.forEach((l) => {
    const prev = cityMap.get(l.city) || { city: l.city, count: 0, totalSar: 0 };
    prev.count += 1;
    prev.totalSar += l.price;
    cityMap.set(l.city, prev);
  });
  const regionsSheetData = Array.from(cityMap.values())
    .sort((a, b) => b.totalSar - a.totalSar)
    .map((r) => ({
      'المدينة / المنطقة': r.city,
      'عدد الإعلانات': r.count,
      'القيمة السوقية (ر.س)': r.totalSar,
    }));
  const wsRegions = XLSX.utils.json_to_sheet(regionsSheetData);
  wsRegions['!cols'] = [{ wch: 20 }, { wch: 16 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsRegions, 'مناطق المملكة');

  const catsSheetData = categories.map((c) => ({
    الفئة: c.name,
    'السلالات المسجلة': c.breeds.join('، '),
    'عدد السلالات': c.breeds.length,
  }));
  const wsCategories = XLSX.utils.json_to_sheet(catsSheetData);
  wsCategories['!cols'] = [{ wch: 18 }, { wch: 44 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsCategories, 'الفئات والسلالات');

  XLSX.writeFile(wb, 'mirba-dashboard-report.xlsx');
}

export function exportDataJson(
  listings: ListingItem[],
  transactions: CommissionTransaction[],
  categories: CategoryBreed[],
  commissionRate: number
) {
  const payload = {
    platform: 'مرباع — سوق المواشي السعودية',
    exportedAt: new Date().toISOString(),
    summary: {
      totalListings: listings.length,
      approvedListings: listings.filter((l) => l.status === 'approved').length,
      pendingListings: listings.filter((l) => l.status === 'pending').length,
      totalMarketValueSar: listings.reduce((s, l) => s + l.price, 0),
      commissionRatePercent: commissionRate,
      collectedCommissionsSar: transactions
        .filter((t) => t.status === 'محصل')
        .reduce((s, t) => s + t.commissionAmount, 0),
    },
    categories,
    listings,
    commissions: transactions,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  downloadBlob(blob, 'mirba-dashboard-data.json');
}
