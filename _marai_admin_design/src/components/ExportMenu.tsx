import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Table2,
} from 'lucide-react';
import { ExportFormat } from '../utils/exportReports';

interface ExportMenuProps {
  onExport: (format: ExportFormat) => void;
  variant?: 'default' | 'primary';
}

const EXPORT_OPTIONS: {
  id: ExportFormat;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    id: 'pdf',
    label: 'تقرير PDF (طباعة / حفظ)',
    desc: 'تقرير تنفيذي منسق باللغة العربية',
    icon: FileText,
    iconBg: 'bg-[#FEECEE]',
    iconColor: 'text-[#EF4444]',
  },
  {
    id: 'xlsx',
    label: 'ملف إكسل (Excel .xlsx)',
    desc: 'مصنف متعدد الأوراق (إعلانات وعمولات)',
    icon: FileSpreadsheet,
    iconBg: 'bg-[#E6F7EE]',
    iconColor: 'text-[#10B981]',
  },
  {
    id: 'csv',
    label: 'جدول بيانات (CSV)',
    desc: 'متوافق مع Excel وجوجل شيت',
    icon: Table2,
    iconBg: 'bg-[#E8F5EE]',
    iconColor: 'text-[#1D5438]',
  },
  {
    id: 'json',
    label: 'ملف بيانات (JSON)',
    desc: 'نسخة منظمة للأنظمة والتكامل',
    icon: FileJson,
    iconBg: 'bg-[#EBF3FE]',
    iconColor: 'text-[#3B82F6]',
  },
];

export const ExportMenu: React.FC<ExportMenuProps> = ({
  onExport,
  variant = 'default',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#16422B] whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 rounded-xl border border-[#E6E9ED] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={buttonClasses}
      >
        <Download
          className={`h-3.5 w-3.5 ${
            variant === 'primary' ? 'text-[#34D399]' : 'text-[#1D5438]'
          }`}
        />
        <span>تصدير التقرير</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${variant === 'primary' ? 'text-white/80' : 'text-[#6B7280]'}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E6E9ED] bg-white p-1.5 shadow-xl"
        >
          <div className="px-3 py-1.5 text-[11px] font-bold text-[#6B7280]">
            اختر صيغة التصدير
          </div>
          <div className="space-y-0.5">
            {EXPORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onExport(opt.id);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-right transition-colors hover:bg-[#F5F7F6]"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${opt.iconBg} ${opt.iconColor}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#111827]">{opt.label}</p>
                    <p className="truncate text-[10.5px] text-[#6B7280]">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
