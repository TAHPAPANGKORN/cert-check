'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import type {
  Submission,
  AppealRequest,
  StudentProgressRecord,
  CertStatus,
} from '@/lib/cwie-data';

export function ReviewerWorkspace({
  activeTab,
  submissions,
  appeals,
  studentProgress,
  onReviewerDecision,
  onApproveAppeal,
}: {
  activeTab: string;
  submissions: Submission[];
  appeals: AppealRequest[];
  studentProgress: StudentProgressRecord[];
  onReviewerDecision: (id: string, newStatus: CertStatus) => void;
  onApproveAppeal: (appealId: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAtRisk, setOnlyAtRisk] = useState(false);

  if (activeTab === 'mapping') {
    const pendingMapping = submissions.filter(
      (s) => s.status === 'รอพิจารณาหลักสูตร'
    );

    return (
      <section className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              พิจารณาอนุมัติ Mapping นอกตารางมาตรฐาน &amp; เทียบโอนหน่วยกิต CAT
            </h2>
            <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
              ตรวจสอบคำอธิบายรายวิชา (Syllabus) และความสอดคล้องของผลลัพธ์การเรียนรู้ (PLO/CLO)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0">
            รอพิจารณา {pendingMapping.length} รายการ
          </span>
        </div>

        {pendingMapping.length > 0 ? (
          pendingMapping.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                    {item.id}
                  </span>
                  <span className="font-label text-[12px] font-semibold text-light-primary">
                    {item.type}
                  </span>
                </div>
                <p className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                  {item.course} ({item.issuer} • {item.hours} ชม.)
                </p>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  ผู้ยื่น: {item.studentId} {item.studentName} • แนบ Syllabus ครบถ้วน • เสนอเทียบโอนเข้าหมวดวิชาเลือกเฉพาะทาง
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => onReviewerDecision(item.id, 'อนุมัติแล้ว')}
                  className="px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-success text-on-success font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                >
                  อนุมัติ Mapping / CAT
                </button>
                <button
                  type="button"
                  onClick={() => onReviewerDecision(item.id, 'ตีกลับแก้ไข')}
                  className="px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-error text-light-on-error font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                >
                  ไม่อนุมัติ
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="font-body text-[14px] text-light-on-surface-variant py-6 text-center">
            ไม่มีคำขอรออนุมัติ Mapping นอกมาตรฐานในขณะนี้
          </p>
        )}
      </section>
    );
  }

  if (activeTab === 'appeals') {
    return (
      <section className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
            พิจารณาคำร้องขอทบทวนหรือแก้ไขผลหลังปิดรอบ
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0">
            ทั้งหมด {appeals.length} คำร้อง
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {appeals.map((appeal) => (
            <div
              key={appeal.id}
              className="p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[13px] font-medium text-light-on-surface break-words">
                  {appeal.id} • {appeal.studentId} {appeal.studentName} (
                  {appeal.major})
                </span>
                <p className="font-body text-[14px] text-light-on-surface">
                  {appeal.description}
                </p>
                <span className="font-label text-[11px] font-medium text-light-on-surface-variant">
                  {appeal.note}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                {appeal.status === 'อนุมัติแล้ว' ? (
                  <span className="px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-semibold">
                    อนุมัติแก้ไขผลแล้ว
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onApproveAppeal(appeal.id)}
                    className="w-full md:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                  >
                    อนุมัติแก้ไขผล
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // activeTab === 'progress'
  const filteredStudents = studentProgress.filter((st) => {
    const matchesSearch =
      st.studentId.includes(searchQuery.trim()) ||
      st.studentName.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const isAtRisk =
      st.prepHours < st.prepRequired || st.academicHours < st.academicRequired;
    return matchesSearch && (!onlyAtRisk || isAtRisk);
  });

  return (
    <section className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
          ติดตามความก้าวหน้านิสิตสาขา CS และคัดกรองกลุ่มเสี่ยง
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหารหัสหรือชื่อนิสิต..."
              className="w-full sm:w-60 pl-9 pr-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[13px] focus:outline-none focus:border-light-primary"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyAtRisk((prev) => !prev)}
            className={`px-3.5 py-2 min-h-[44px] sm:min-h-0 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyAtRisk
                ? 'bg-light-error text-light-on-error'
                : 'bg-light-error-container text-light-on-error-container'
            }`}
          >
            กลุ่มเสี่ยงชั่วโมงไม่ครบ 18 คน
          </button>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-light-surface-container">
        {filteredStudents.map((st) => {
          const missingPrep = Math.max(0, st.prepRequired - st.prepHours);
          const missingAcad = Math.max(
            0,
            st.academicRequired - st.academicHours
          );
          const missingTotal = missingPrep + missingAcad;
          const complete = missingTotal === 0;
          return (
            <div key={st.studentId} className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[13px] font-medium tabular-nums">
                  {st.studentId}
                </span>
                {complete ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-medium">
                    ครบเกณฑ์พร้อมออกสหกิจ
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] font-medium">
                    ต้องติดตาม (ขาด {missingTotal} ชม.)
                  </span>
                )}
              </div>
              <p className="font-body text-[14px] font-medium text-light-on-surface">
                {st.studentName}
              </p>
              <div className="flex items-center justify-between font-label text-[12px] text-light-on-surface-variant tabular-nums">
                <span>
                  เตรียมฯ: {st.prepHours}/{st.prepRequired} ชม.
                </span>
                <span>
                  วิชาการ: {st.academicHours}/{st.academicRequired} ชม.
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                รหัสนิสิต
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                ชื่อ-สกุล
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                เตรียมความพร้อม (≥30)
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                วิชาการ (≥12)
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                สถานะความพร้อม
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-surface-container font-body text-[14px]">
            {filteredStudents.map((st) => {
              const missingPrep = Math.max(0, st.prepRequired - st.prepHours);
              const missingAcad = Math.max(
                0,
                st.academicRequired - st.academicHours
              );
              const missingTotal = missingPrep + missingAcad;
              const complete = missingTotal === 0;
              return (
                <tr
                  key={st.studentId}
                  className="hover:bg-light-surface-container-low transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-[13px] font-medium tabular-nums">
                    {st.studentId}
                  </td>
                  <td className="px-4 py-3">{st.studentName}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {st.prepHours} / {st.prepRequired} ชม.
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {st.academicHours} / {st.academicRequired} ชม.
                  </td>
                  <td className="px-4 py-3">
                    {complete ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-medium">
                        ครบเกณฑ์พร้อมออกสหกิจ
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] font-medium">
                        ต้องติดตาม (ขาด {missingTotal} ชม.)
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
