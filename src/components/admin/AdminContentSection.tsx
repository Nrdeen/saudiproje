import { useState } from 'react';
import { BookOpen, HelpCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Article, FAQ } from '../../types/marketplace';
import { api } from '../../lib/api';
import { formatRelativeArabicTime } from '../../lib/format';
import { Modal } from '../Modal';

interface AdminContentSectionProps {
  articles: Article[];
  faqs: FAQ[];
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

export function AdminContentSection({
  articles,
  faqs,
  onRefreshData,
  onNotify,
}: AdminContentSectionProps) {
  const [tab, setTab] = useState<'articles' | 'faqs'>('articles');

  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editArticleTarget, setEditArticleTarget] = useState<Article | null>(null);
  const [deleteArticleTarget, setDeleteArticleTarget] = useState<Article | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('الرعاية والتغذية');
  const [artReadTime, setArtReadTime] = useState('4');
  const [artImageUrl, setArtImageUrl] = useState('');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artBusy, setArtBusy] = useState(false);
  const [artError, setArtError] = useState('');

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editFaqTarget, setEditFaqTarget] = useState<FAQ | null>(null);
  const [deleteFaqTarget, setDeleteFaqTarget] = useState<FAQ | null>(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqBusy, setFaqBusy] = useState(false);
  const [faqError, setFaqError] = useState('');

  const openCreateArticle = () => {
    setEditArticleTarget(null);
    setArtTitle('');
    setArtCategory('الرعاية والتغذية');
    setArtReadTime('4');
    setArtImageUrl('');
    setArtExcerpt('');
    setArtContent('');
    setArtError('');
    setArticleModalOpen(true);
  };

  const openEditArticle = (article: Article) => {
    setEditArticleTarget(article);
    setArtTitle(article.title);
    setArtCategory(article.category);
    setArtReadTime(String(article.readTimeMinutes));
    setArtImageUrl(article.imageUrl || '');
    setArtExcerpt(article.excerpt);
    setArtContent(article.content);
    setArtError('');
    setArticleModalOpen(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (artBusy) return;
    setArtBusy(true);
    setArtError('');
    try {
      const payload = {
        title: artTitle.trim(),
        category: artCategory.trim(),
        readTimeMinutes: Number(artReadTime) || 4,
        excerpt: artExcerpt.trim(),
        content: artContent.trim(),
        ...(artImageUrl.trim() ? { imageUrl: artImageUrl.trim() } : {}),
      };
      if (editArticleTarget) {
        await api.updateArticle(editArticleTarget.id, payload);
        onNotify?.('تم تحديث المقال الإرشادي');
      } else {
        await api.createArticle(payload);
        onNotify?.('تم نشر المقال الإرشادي الجديد');
      }
      await onRefreshData?.();
      setArticleModalOpen(false);
    } catch (err: any) {
      setArtError(err?.message || 'تعذر حفظ المقال');
    } finally {
      setArtBusy(false);
    }
  };

  const handleDeleteArticle = async () => {
    if (!deleteArticleTarget || artBusy) return;
    setArtBusy(true);
    try {
      await api.deleteArticle(deleteArticleTarget.id);
      await onRefreshData?.();
      onNotify?.('تم حذف المقال الإرشادي');
      setDeleteArticleTarget(null);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف المقال');
    } finally {
      setArtBusy(false);
    }
  };

  const openCreateFaq = () => {
    setEditFaqTarget(null);
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqError('');
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: FAQ) => {
    setEditFaqTarget(faq);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
    setFaqError('');
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (faqBusy) return;
    setFaqBusy(true);
    setFaqError('');
    try {
      const payload = { question: faqQuestion.trim(), answer: faqAnswer.trim() };
      if (editFaqTarget) {
        await api.updateFaq(editFaqTarget.id, payload);
        onNotify?.('تم تحديث السؤال الشائع');
      } else {
        await api.createFaq(payload);
        onNotify?.('تمت إضافة السؤال الشائع الجديد');
      }
      await onRefreshData?.();
      setFaqModalOpen(false);
    } catch (err: any) {
      setFaqError(err?.message || 'تعذر حفظ السؤال الشائع');
    } finally {
      setFaqBusy(false);
    }
  };

  const handleDeleteFaq = async () => {
    if (!deleteFaqTarget || faqBusy) return;
    setFaqBusy(true);
    try {
      await api.deleteFaq(deleteFaqTarget.id);
      await onRefreshData?.();
      onNotify?.('تم حذف السؤال الشائع');
      setDeleteFaqTarget(null);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف السؤال الشائع');
    } finally {
      setFaqBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('articles')}
            className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              tab === 'articles'
                ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-border)]'
            }`}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>المقالات والأدلة ({articles.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('faqs')}
            className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              tab === 'faqs'
                ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-border)]'
            }`}
          >
            <HelpCircle size={15} aria-hidden="true" />
            <span>الأسئلة الشائعة ({faqs.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={tab === 'articles' ? openCreateArticle : openCreateFaq}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus size={14} aria-hidden="true" />
          <span>{tab === 'articles' ? 'مقال جديد' : 'سؤال جديد'}</span>
        </button>
      </div>

      {tab === 'articles' ? (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
          {articles.length === 0 ? (
            <p className="p-8 text-center text-xs text-[var(--color-muted)]">لا توجد مقالات مضافة بعد.</p>
          ) : (
            articles.map((art) => (
              <div
                key={art.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="font-display text-sm font-extrabold text-[var(--color-ink)]">
                    {art.title}
                  </p>
                  <p className="text-xs text-[var(--color-muted)] tabular-nums">
                    {art.category} · {art.readTimeMinutes} دقائق قراءة ·{' '}
                    {formatRelativeArabicTime(art.publishedAt)}
                  </p>
                  <p className="text-xs text-[var(--color-muted)] line-clamp-2">{art.excerpt}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditArticle(art)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteArticleTarget(art)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
          {faqs.length === 0 ? (
            <p className="p-8 text-center text-xs text-[var(--color-muted)]">لا توجد أسئلة شائعة مضافة.</p>
          ) : (
            faqs.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[var(--color-ink)]">{item.question}</p>
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed">{item.answer}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditFaq(item)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteFaqTarget(item)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <Modal
        open={articleModalOpen}
        onClose={() => setArticleModalOpen(false)}
        title={editArticleTarget ? 'تعديل المقال الإرشادي' : 'نشر مقال إرشادي جديد'}
        size="lg"
      >
        <form onSubmit={handleSaveArticle} className="space-y-3.5">
          {artError && (
            <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {artError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold mb-1">عنوان المقال</label>
            <input
              type="text"
              value={artTitle}
              onChange={(e) => setArtTitle(e.target.value)}
              required
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">التصنيف</label>
              <input
                type="text"
                value={artCategory}
                onChange={(e) => setArtCategory(e.target.value)}
                required
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">مدة القراءة (دقائق)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={artReadTime}
                onChange={(e) => setArtReadTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">رابط الصورة (اختياري)</label>
              <input
                type="text"
                dir="ltr"
                value={artImageUrl}
                onChange={(e) => setArtImageUrl(e.target.value)}
                placeholder="/assets/..."
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">ملخص قصير</label>
            <input
              type="text"
              value={artExcerpt}
              onChange={(e) => setArtExcerpt(e.target.value)}
              required
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">محتوى المقال الكامل</label>
            <textarea
              rows={5}
              value={artContent}
              onChange={(e) => setArtContent(e.target.value)}
              required
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setArticleModalOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={artBusy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
            >
              {artBusy ? 'جاري الحفظ...' : 'حفظ المقال'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteArticleTarget)}
        onClose={() => setDeleteArticleTarget(null)}
        title="حذف المقال"
        subtitle={deleteArticleTarget?.title}
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-muted)]">هل أنت متأكد من حذف هذا المقال نهائياً؟</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteArticleTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={artBusy}
              onClick={handleDeleteArticle}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        title={editFaqTarget ? 'تعديل السؤال الشائع' : 'إضافة سؤال شائع'}
        size="md"
      >
        <form onSubmit={handleSaveFaq} className="space-y-4">
          {faqError && (
            <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {faqError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold mb-1">نص السؤال</label>
            <input
              type="text"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              required
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الإجابة</label>
            <textarea
              rows={4}
              value={faqAnswer}
              onChange={(e) => setFaqAnswer(e.target.value)}
              required
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFaqModalOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={faqBusy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
            >
              {faqBusy ? 'جاري الحفظ...' : 'حفظ السؤال'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteFaqTarget)}
        onClose={() => setDeleteFaqTarget(null)}
        title="حذف السؤال الشائع"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-muted)]">هل أنت متأكد من حذف هذا السؤال؟</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteFaqTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={faqBusy}
              onClick={handleDeleteFaq}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
