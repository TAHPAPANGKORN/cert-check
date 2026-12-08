'use client';

import { BadgeCheck } from 'lucide-react';
import { BRANCH_STATS, type Submission } from '@/lib/cwie-data';

export function ExecutiveWorkspace({
  activeTab,
  submissions,
  finalSignedOff,
  onConfirmSignoff,
}: {
  activeTab: string;
  submissions: Submission[];
  finalSignedOff: boolean;
  onConfirmSignoff: () => void;
}) {
  const extraApproved = Math.max(
    0,
    submissions.filter((s) => s.status === 'อนุมัติแล้ว').length - 1
  );
  const extraCatApproved = submissions.filter(
    (s) => s.type === 'เทียบโอน CAT' && s.status === 'อนุมัติแล้ว'
  ).length;
  const pendingCatCount = submissions.filter(
    (s) => s.type === 'เทียบโอน CAT' && s.status === 'รอพิจารณาหลักสูตร'
  ).length;
  const totalApprovedCerts = 1482 + extraApproved;
  const totalCatApproved = 46 + extraCatApproved;

  if (activeTab === 'dashboard') {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-5 flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              นิสิตครบเกณฑ์สหกิจทั้งหมด
            </span>
            <span className="font-headline text-[28px] sm:text-[36px] leading-9 sm:leading-[44px] font-bold text-light-primary tabular-nums">
              78.4%
            </span>
            <span className="font-body text-[14px] text-success">
              329 / 420 คน (เพิ่มขึ้น 12% จากรอบก่อน)
            </span>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-5 flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              เกียรติบัตรผ่านการรับรอง
            </span>
            <span className="font-headline text-[28px] sm:text-[36px] leading-9 sm:leading-[44px] font-bold text-light-on-surface tabular-nums">
              {totalApprovedCerts.toLocaleString('en-US')}
            </span>
            <span className="font-body text-[14px] text-light-on-surface-variant">
              BUU MOOC 64% • Thai MOOC 28%
            </span>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-5 flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              คำขอเทียบโอน CAT อนุมัติ
            </span>
            <span className="font-headline text-[28px] sm:text-[36px] leading-9 sm:leading-[44px] font-bold text-light-on-surface tabular-nums">
              {totalCatApproved}
            </span>
            <span className="font-body text-[14px] text-light-on-surface-variant">
              รอคณะกรรมการพิจารณา {4 + pendingCatCount} คำขอ
            </span>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-5 flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              เอกสารต้องสงสัย / ตีกลับ
            </span>
            <span className="font-headline text-[28px] sm:text-[36px] leading-9 sm:leading-[44px] font-bold text-light-error tabular-nums">
              3.2%
            </span>
            <span className="font-body text-[14px] text-light-on-surface-variant">
              48 ฉบับ (QR หมดอายุ / ชื่อไม่ตรง)
            </span>
          </article>
        </section>

        <section className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
          <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
            สัดส่วนนิสิตครบเกณฑ์แยกตามสาขาวิชา (ใช้ประกอบการจัดอบรมออนไซต์เสริม)
          </h2>
          <div className="flex flex-col gap-4">
            {BRANCH_STATS.map((b) => {
              const pct = Math.round((b.passed / b.total) * 100);
              return (
                <div key={b.code} className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 font-body text-[14px]">
                    <span className="font-medium text-light-on-surface">
                      {b.name}
                    </span>
                    <span className="tabular-nums text-light-on-surface-variant shrink-0">
                      {b.passed}/{b.total} คน ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-light-surface-container rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-light-primary h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // activeTab === 'signoff'
  return (
    <section className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="font-title text-[17px] sm:text-[18px] leading-[26px] font-semibold text-light-on-surface">
            อนุมัติรับรองผลขั้นสุดท้ายก่อนปิดรอบ (Final Executive Sign-off)
          </h2>
          <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant mt-1">
            การอนุมัติขั้นสุดท้ายถือเป็นการรับรองและล็อกข้อมูลเพื่อส่งออกเข้าสู่ระบบทะเบียนกลาง (REG)
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full font-label text-[12px] font-semibold whitespace-nowrap shrink-0 ${
            finalSignedOff
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {finalSignedOff ? 'ลงนามรับรองผลแล้ว' : 'รอการลงนามรับรอง'}
        </span>
      </div>

      <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 font-body text-[14px]">
        <div>
          <span className="text-light-on-surface-variant">รอบการยื่น:</span>{' '}
          <strong>ภาคปลาย ปีการศึกษา 2569</strong>
        </div>
        <div>
          <span className="text-light-on-surface-variant">นิสิตผ่านเกณฑ์:</span>{' '}
          <strong className="tabular-nums">329 รายชื่อ</strong>
        </div>
        <div>
          <span className="text-light-on-surface-variant">เทียบโอน CAT:</span>{' '}
          <strong className="tabular-nums">{totalCatApproved} รายวิชา</strong>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onConfirmSignoff}
          disabled={finalSignedOff}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer disabled:cursor-not-allowed"
        >
          <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {finalSignedOff
              ? 'ลงนามรับรองและล็อกข้อมูลแล้ว'
              : 'ลงนามอนุมัติรับรองผลขั้นสุดท้าย & ล็อกข้อมูลส่ง REG'}
          </span>
        </button>
      </div>
    </section>
  );
}
