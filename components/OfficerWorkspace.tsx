'use client';

import { useState, useRef } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Forward,
  Upload,
  Download,
  Plus,
} from 'lucide-react';
import type {
  Submission,
  CriteriaConfig,
  MappingCourse,
  CertStatus,
} from '@/lib/cwie-data';
import { StatusBadge } from './StatusBadge';

export function OfficerWorkspace({
  activeTab,
  submissions,
  selectedCertId,
  criteria,
  mappings,
  finalSignedOff,
  onSelectCert,
  onDecision,
  onSaveCriteria,
  onAddMapping,
  onImportReg,
  onExportCsv,
  onToast,
}: {
  activeTab: string;
  submissions: Submission[];
  selectedCertId: string;
  criteria: CriteriaConfig;
  mappings: MappingCourse[];
  finalSignedOff: boolean;
  onSelectCert: (id: string) => void;
  onDecision: (id: string, newStatus: CertStatus, reason: string) => void;
  onSaveCriteria: (next: CriteriaConfig) => void;
  onAddMapping: (course: Omit<MappingCourse, 'id'>) => void;
  onImportReg: (count: number) => void;
  onExportCsv: () => void;
  onToast: (msg: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | CertStatus>('all');
  const [reasonNote, setReasonNote] = useState('');

  const [prepMin, setPrepMin] = useState(criteria.prepMinHours);
  const [prepCap, setPrepCap] = useState(criteria.prepOnlineCap);
  const [acadMin, setAcadMin] = useState(criteria.academicMinHours);
  const [acadCapLabel, setAcadCapLabel] = useState(
    criteria.academicOnlineCapLabel
  );

  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCategory, setNewCategory] = useState('เตรียมความพร้อม');
  const [newHours, setNewHours] = useState(6);

  const importInputRef = useRef<HTMLInputElement>(null);

  const filteredQueue =
    statusFilter === 'all'
      ? submissions
      : submissions.filter((s) => s.status === statusFilter);

  const selected =
    filteredQueue.find((s) => s.id === selectedCertId) ??
    submissions.find((s) => s.id === selectedCertId) ??
    filteredQueue[0] ??
    submissions[0];

  const pendingCount = submissions.filter((s) => s.status === 'รอตรวจ').length;

  const handleDecisionClick = (newStatus: CertStatus) => {
    if (!selected) return;
    if (newStatus === 'ตีกลับแก้ไข' && !reasonNote.trim()) {
      onToast('กรุณาระบุเหตุผลประกอบการตีกลับเอกสาร');
      return;
    }
    onDecision(selected.id, newStatus, reasonNote.trim());
    setReasonNote('');
  };

  if (activeTab === 'queue') {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Verification Queue */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              คิวตรวจสอบเกียรติบัตร (Pre-check + OCR)
            </h2>
            <div className="w-full sm:w-auto overflow-x-auto">
              <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container rounded-lg">
                {(
                  [
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'รอตรวจ', label: `รอตรวจ (${pendingCount})` },
                    { id: 'อนุมัติแล้ว', label: 'อนุมัติแล้ว' },
                    { id: 'ตีกลับแก้ไข', label: 'ตีกลับ' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md font-label text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === f.id
                        ? 'bg-light-surface text-light-on-surface shadow-xs'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-light-surface-container">
            {filteredQueue.length === 0 ? (
              <div className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
                ไม่พบรายการเกียรติบัตรในสถานะที่เลือก
              </div>
            ) : (
              filteredQueue.map((item) => {
                const isSel = selected && item.id === selected.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectCert(item.id)}
                    className={`w-full text-left px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4 transition-colors cursor-pointer ${
                      isSel
                        ? 'bg-light-primary-container'
                        : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                          {item.id}
                        </span>
                        <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                          {item.studentId} {item.studentName} ({item.major})
                        </span>
                      </div>
                      <p className="font-body text-[14px] text-light-on-surface font-medium truncate">
                        {item.course}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-[11px] font-medium text-light-on-surface-variant">
                          {item.issuer} • {item.hours} ชม.
                        </span>
                        {item.flag ? (
                          <span className="px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-medium">
                            {item.flag}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-medium">
                            {item.qrStatus}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 self-start">
                      <StatusBadge status={item.status} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </article>

        {/* Right: Split Inspection & 3 Decision Actions */}
        {selected && (
          <article className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-light-surface-container">
              <div className="min-w-0">
                <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                  ตรวจทานเอกสาร: {selected.id}
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  {selected.studentId} {selected.studentName}
                </p>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  ผลการตรวจความแท้ (External Verify)
                </span>
                <span
                  className={`font-label text-[12px] font-semibold ${
                    selected.qrStatus === 'QR Valid'
                      ? 'text-success'
                      : 'text-light-error'
                  }`}
                >
                  {selected.qrStatus}
                </span>
              </div>
              <p className="font-body text-[14px] text-light-on-surface">
                <strong>รายวิชา (OCR):</strong> {selected.course}
              </p>
              <p className="font-body text-[14px] text-light-on-surface">
                <strong>ผู้ออก:</strong> {selected.issuer} •{' '}
                <strong>จำนวน:</strong> {selected.hours} ชม.
              </p>
              <p className="font-mono text-[13px] font-medium text-light-primary break-all sm:truncate">
                {selected.verifyUrl || 'ไม่พบ Verify URL (แนบหลักฐานเสริม)'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                className="font-label text-[12px] font-semibold text-light-on-surface"
                htmlFor="officer-reason"
              >
                หมายเหตุ / เหตุผลการพิจารณา (บังคับเมื่อตีกลับ)
              </label>
              <textarea
                id="officer-reason"
                rows={2}
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                placeholder="ระบุเหตุผลมาตรฐาน เช่น ชื่อผู้เรียนไม่ตรงกับฐานข้อมูล หรือคอร์สนอกตารางมาตรฐาน..."
                className="px-3 py-2 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-light-surface-container">
              <button
                type="button"
                onClick={() => handleDecisionClick('อนุมัติแล้ว')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-success text-on-success font-label text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>อนุมัติ (ตามตารางมาตรฐาน)</span>
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDecisionClick('ตีกลับแก้ไข')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg bg-light-error text-light-on-error font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ตีกลับพร้อมเหตุผล</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDecisionClick('รอพิจารณาหลักสูตร')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Forward className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ส่งต่ออาจารย์ฯ</span>
                </button>
              </div>
            </div>
          </article>
        )}
      </section>
    );
  }

  if (activeTab === 'criteria') {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
        <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              กำหนดโครงสร้างรอบและเกณฑ์ชั่วโมง
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              ตั้งค่าตัวเลขเกณฑ์ได้โดยตรงในระบบโดยไม่ต้องแก้โค้ด
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                เตรียมความพร้อมขั้นต่ำ (ชม.)
              </label>
              <input
                type="number"
                min={1}
                value={prepMin}
                onChange={(e) => setPrepMin(Number(e.target.value))}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                เพดานออนไลน์เตรียมความพร้อม
              </label>
              <input
                type="number"
                min={1}
                value={prepCap}
                onChange={(e) => setPrepCap(Number(e.target.value))}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                วิชาการขั้นต่ำ (ชม.)
              </label>
              <input
                type="number"
                min={1}
                value={acadMin}
                onChange={(e) => setAcadMin(Number(e.target.value))}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                เพดานออนไลน์ (ITDI/CS | SE/AAI)
              </label>
              <input
                type="text"
                value={acadCapLabel}
                onChange={(e) => setAcadCapLabel(e.target.value)}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() =>
                onSaveCriteria({
                  prepMinHours: prepMin,
                  prepOnlineCap: prepCap,
                  academicMinHours: acadMin,
                  academicOnlineCapLabel: acadCapLabel,
                })
              }
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 cursor-pointer"
            >
              บันทึกเกณฑ์ชั่วโมง
            </button>
          </div>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
          <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
            ตารางมาตรฐาน Mapping รายวิชา / คอร์ส MOOC
          </h2>

          {/* Mobile Card List */}
          <div className="sm:hidden divide-y divide-light-surface-container border border-light-outline-variant rounded-lg">
            {mappings.map((m) => (
              <div key={m.id} className="p-3 flex flex-col gap-1">
                <p className="font-body text-[14px] font-medium text-light-on-surface">
                  {m.courseTitle}
                </p>
                <div className="flex items-center justify-between font-label text-[12px] text-light-on-surface-variant">
                  <span>{m.category}</span>
                  <span className="tabular-nums font-semibold text-light-on-surface">
                    {m.hours} ชม.
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / Tablet Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-3 py-2 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    คอร์ส MOOC
                  </th>
                  <th className="px-3 py-2 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    หมวด / CAT
                  </th>
                  <th className="px-3 py-2 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ชั่วโมง
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container font-body text-[14px]">
                {mappings.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2.5">{m.courseTitle}</td>
                    <td className="px-3 py-2.5">{m.category}</td>
                    <td className="px-3 py-2.5 tabular-nums">{m.hours} ชม.</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCourseTitle.trim()) return;
              onAddMapping({
                courseTitle: newCourseTitle.trim(),
                issuer: 'BUU MOOC',
                category: newCategory,
                hours: Number(newHours) || 6,
              });
              setNewCourseTitle('');
            }}
            className="pt-3 border-t border-light-surface-container grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              type="text"
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              placeholder="เพิ่มคอร์ส MOOC ใหม่..."
              className="sm:col-span-6 px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[13px]"
            />
            <div className="grid grid-cols-2 sm:contents gap-2">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="sm:col-span-3 px-2 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[13px]"
              >
                <option value="เตรียมความพร้อม">เตรียมความพร้อม</option>
                <option value="วิชาการ">วิชาการ</option>
              </select>
              <input
                type="number"
                min={1}
                value={newHours}
                onChange={(e) => setNewHours(Number(e.target.value))}
                aria-label="จำนวนชั่วโมง"
                className="sm:col-span-1 px-2 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[13px] tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary-container text-light-on-primary-container font-label text-[12px] font-semibold hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>เพิ่ม</span>
            </button>
          </form>
        </article>
      </section>
    );
  }

  // activeTab === 'export'
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
      <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
            นำเข้าข้อมูลนิสิตและชั่วโมงกิจกรรมออนไซต์
          </h2>
          <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant mt-1">
            Import Excel / CSV จากระบบทะเบียนกลาง (REG) และกิจกรรมคณะ เพื่อรวมยอดออนไลน์ + ออนไซต์อัตโนมัติ
          </p>
        </div>
        <input
          ref={importInputRef}
          type="file"
          accept=".csv,.xlsx"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportReg(420);
          }}
          className="hidden"
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => onImportReg(420)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-[14px] font-semibold text-light-on-surface transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>จำลองนำเข้าไฟล์ REG / ออนไซต์ (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface hover:bg-light-surface-container font-label text-[13px] font-semibold text-light-on-surface-variant cursor-pointer"
          >
            เลือกไฟล์
          </button>
        </div>
      </article>

      <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              ส่งออกข้อมูลเข้าสู่ระบบทะเบียน REG / CAT
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                finalSignedOff
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {finalSignedOff
                ? 'ผู้บริหารลงนามแล้ว'
                : 'รอผู้บริหารลงนามขั้นสุดท้าย'}
            </span>
          </div>
          <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant mt-1">
            ส่งออกไฟล์มาตรฐาน Excel / CSV สำหรับชั่วโมงสหกิจศึกษาและผลเทียบโอนหน่วยกิต CAT
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ส่งออกไฟล์ REG &amp; CAT (Excel/CSV)</span>
        </button>
      </article>
    </section>
  );
}
