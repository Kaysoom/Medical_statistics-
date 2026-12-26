import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F6270] text-white font-medium hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:text-[#0D161A] dark:hover:bg-[#58B8C6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6270] ${
          compact ? 'h-9 px-3 text-xs' : 'h-10 px-4 text-sm'
        }`}
        aria-label="تثبيت التطبيق على الجهاز"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#132026] text-[#0F1F26] dark:text-[#E8F1F4] font-medium hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'h-9 px-3 text-xs' : 'h-10 px-4 text-sm'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="تثبيت التطبيق على آيفون وآيباد"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-6 shadow-xl animate-sheet">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                  تثبيت التطبيق على الهاتف
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="p-1.5 rounded-lg text-[#485E68] dark:text-[#A8BCC4] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#485E68] dark:text-[#A8BCC4] list-decimal list-inside">
                <li>اضغط على زر المشاركة (Share) في شريط متصفح Safari.</li>
                <li>اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
                <li>اضغط «إضافة» ليصبح التطبيق متاحاً للعمل دون اتصال.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-11 rounded-lg bg-[#0F6270] text-white text-sm font-medium hover:bg-[#0B4B56] transition-colors cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 md:right-auto z-40 inline-flex items-center gap-2 rounded-xl bg-[#A1520A] text-white px-4 py-2.5 text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>وضع عدم الاتصال مفعّل — يتم عرض الأسئلة وحفظ تقدمك محلياً.</span>
    </div>
  );
};
