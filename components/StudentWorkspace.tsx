'use client';

import { useState, useRef } from 'react';
import {
  CloudUpload,
  ScanLine,
  QrCode,
  CheckCircle2,
  Send,
  BadgeCheck,
} from 'lucide-react';
import type {
  Submission,
  CriteriaConfig,
  MappingCourse,
} from '@/lib/cwie-data';
import { StatusBadge } from './StatusBadge';
import { Modal } from './UiPrimitives';

export function StudentWorkspace({
  activeTab,
  submissions,
  criteria,
  mappings,
  onChangeTab,
  onSubmitCert,
  onResubmitCert,
  onSubmitAppeal,
  onToast,
}: {
  activeTab: string;
  submissions: Submission[];
  criteria: CriteriaConfig;
  mappings: MappingCourse[];
  onChangeTab: (tab: string) => void;
  onSubmitCert: (payload: {
    type: 'สหกิจศึกษา' | 'เทียบโอน CAT';
    course: string;
    issuer: string;
    hours: number;
    verifyUrl: string;
    fileName?: string;
    category: string;
  }) => void;
  onResubmitCert: (id: string, verifyUrl: string, fileName?: string) => void;
  onSubmitAppeal: (certId: string, reason: string) => void;
  onToast: (msg: string) => void;
}) {
  const myCerts = submissions.filter((s) => s.studentId === '67160072');

  const approvedNewPrepOnline = myCerts
    .filter(
      (c) =>
        c.status === 'อนุมัติแล้ว' &&
        c.category.includes('เตรียมความพร้อม') &&
        c.id !== 'CERT-2569-0138'
    )
    .reduce((sum, c) => sum + c.hours, 0);

  const approvedAcademicOnline = myCerts
    .filter(
      (c) =>
        c.status === 'อนุมัติแล้ว' &&
        c.category.includes('วิชาการ')
    )
    .reduce((sum, c) => sum + c.hours, 0);

  const prepOnline = Math.min(criteria.prepOnlineCap, 12 + approvedNewPrepOnline);
  const prepOnsite = 12;
  const prepTotal = prepOnline + prepOnsite;
  const prepRemaining = Math.max(0, criteria.prepMinHours - prepTotal);
  const prepPct = Math.min(100, Math.round((prepTotal / criteria.prepMinHours) * 100));

  const academicOnlineCap = 6;
  const academicOnline = Math.min(academicOnlineCap, approvedAcademicOnline);
  const academicOnsite = 3;
  const academicTotal = academicOnline + academicOnsite;
  const academicPct = Math.min(
    100,
    Math.round((academicTotal / criteria.academicMinHours) * 100)
  );

  const catCount = myCerts.filter((c) => c.type === 'เทียบโอน CAT').length;
  const pendingCatCount = myCerts.filter(
    (c) => c.type === 'เทียบโอน CAT' && c.status === 'รอพิจารณาหลักสูตร'
  ).length;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitType, setSubmitType] = useState<'สหกิจศึกษา' | 'เทียบโอน CAT'>(
    'สหกิจศึกษา'
  );
  const [verifyUrl, setVerifyUrl] = useState(
    'https://mooc.buu.ac.th/verify/BUU-69-90451'
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>(
    'buu_mooc_prompt_engineering_67160072.pdf'
  );
  const [ocrScanned, setOcrScanned] = useState(false);
  const [ocrName, setOcrName] = useState('นาย ปภังกร ปิจจวงค์');
  const [ocrIssuer, setOcrIssuer] = useState('BUU MOOC');
  const [ocrCourse, setOcrCourse] = useState(
    'Prompt Engineering & Generative AI for Workplace'
  );
  const [ocrHours, setOcrHours] = useState(6);
  const [ocrCategory, setOcrCategory] = useState('เตรียมความพร้อม (ออนไลน์)');

  const [appealCertId, setAppealCertId] = useState<string | null>(null);
  const [appealText, setAppealText] = useState('');
  const [resubmitTarget, setResubmitTarget] = useState<Submission | null>(null);
  const [resubmitUrl, setResubmitUrl] = useState(
    'https://thaimooc.org/verify/TM-69-51084'
  );
  const [resubmitFile, setResubmitFile] = useState('ux_ui_verified_67160072.pdf');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setOcrScanned(true);
    onToast(`อ่านไฟล์ ${file.name} และสแกน OCR/QR สำเร็จ`);
  };

  const triggerOcrSimulation = () => {
    setOcrScanned(true);
    onToast('สแกน OCR และตรวจสอบ QR Code กับ BUU MOOC สำเร็จ');
  };

  const handleConfirmSubmit = () => {
    const isDuplicate = submissions.some(
      (s) => s.verifyUrl && verifyUrl && s.verifyUrl.trim() === verifyUrl.trim()
    );
    if (isDuplicate) {
      onToast('พบ Verify URL นี้ถูกยื่นในระบบแล้ว (BR-01 ป้องกันไฟล์ซ้ำ)');
      return;
    }

    const mappedCategory =
      submitType === 'เทียบโอน CAT'
        ? 'เทียบโอนรายวิชา (CAT)'
        : ocrCategory;

    onSubmitCert({
      type: submitType,
      course: ocrCourse,
      issuer: ocrIssuer,
      hours: Number(ocrHours) || 6,
      verifyUrl,
      fileName: uploadedFileName,
      category: mappedCategory,
    });
    setOcrScanned(false);
  };

  if (activeTab === 'overview') {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                  ชั่วโมงเตรียมความพร้อม
                </h2>
                <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                  เกณฑ์ ≥ {criteria.prepMinHours} ชม. (ออนไลน์ ≤{' '}
                  {criteria.prepOnlineCap} ชม.)
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                  prepRemaining === 0
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {prepTotal} / {criteria.prepMinHours} ชม.
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-full bg-light-surface-container rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-light-primary h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${prepPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
                <span>
                  ออนไลน์ {prepOnline}/{criteria.prepOnlineCap} ชม. • ออนไซต์{' '}
                  {prepOnsite} ชม.
                </span>
                <span className={prepRemaining === 0 ? 'text-success' : 'text-warning'}>
                  {prepRemaining === 0
                    ? 'ครบเกณฑ์แล้ว'
                    : `ขาดอีก ${prepRemaining} ชม.`}
                </span>
              </div>
            </div>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                  ชั่วโมงวิชาการ (สาขา CS)
                </h2>
                <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                  เกณฑ์ ≥ {criteria.academicMinHours} ชม. (เพดานออนไลน์ CS ≤ 6 ชม.)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap shrink-0">
                {academicTotal} / {criteria.academicMinHours} ชม.
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-full bg-light-surface-container rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-light-primary h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${academicPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant tabular-nums">
                <span>
                  ออนไลน์ {academicOnline}/{academicOnlineCap} ชม. • ออนไซต์{' '}
                  {academicOnsite} ชม.
                </span>
                <span className="text-light-error">
                  {academicOnline >= academicOnlineCap
                    ? 'เต็มเพดานออนไลน์'
                    : `เหลือออนไลน์ ${academicOnlineCap - academicOnline} ชม.`}
                </span>
              </div>
            </div>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                  เทียบโอนหน่วยกิต (CAT)
                </h2>
                <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                  Credit Bank • เทียบโอนรายวิชาหลักสูตร
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap shrink-0">
                {catCount} รายวิชา
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-surface-container font-body text-[14px] leading-[21px] text-light-on-surface-variant">
              <span>
                {pendingCatCount > 0
                  ? `รอคณะกรรมการเทียบโอนพิจารณา ${pendingCatCount} คำขอ`
                  : 'ดำเนินการพิจารณาครบถ้วนแล้ว'}
              </span>
              <button
                type="button"
                onClick={() => onChangeTab('history')}
                className="font-label text-[12px] font-semibold text-light-primary hover:underline shrink-0 cursor-pointer"
              >
                ดูรายละเอียด
              </button>
            </div>
          </article>
        </section>

        <section className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              รายการเกียรติบัตรที่ยื่นล่าสุด
            </h2>
            <button
              type="button"
              onClick={() => onChangeTab('history')}
              className="font-label text-[14px] leading-5 font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              ดูทั้งหมด ({myCerts.length})
            </button>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-light-surface-container">
            {myCerts.map((item) => (
              <div key={item.id} className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                    {item.id}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="font-body text-[14px] text-light-on-surface font-medium">
                  {item.course}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 font-label text-[12px] text-light-on-surface-variant">
                  <span>
                    {item.issuer} • {item.category}
                  </span>
                  <span className="tabular-nums font-semibold text-light-on-surface">
                    {item.hours} ชม.
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    เลขที่คำขอ
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    รายวิชา / แหล่งออก
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    หมวด / ประเภท
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ชั่วโมง
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    สถานะ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container">
                {myCerts.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-light-surface-container-low transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-body text-[14px] text-light-on-surface font-medium">
                        {item.course}
                      </p>
                      <p className="font-label text-[11px] font-medium text-light-on-surface-variant">
                        {item.issuer} • ยื่นเมื่อ {item.date}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-body text-[14px] text-light-on-surface-variant whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[14px] text-light-on-surface tabular-nums whitespace-nowrap">
                      {item.hours} ชม.
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (activeTab === 'submit') {
    const matchedStandard = mappings.some(
      (m) =>
        ocrCourse.toLowerCase().includes(m.courseTitle.split(' ')[0].toLowerCase()) ||
        m.courseTitle.includes('Prompt Engineering')
    );

    return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <article className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-title text-[17px] sm:text-[18px] leading-[26px] font-semibold text-light-on-surface">
              1. อัปโหลดเกียรติบัตรหรือระบุ Verify URL
            </h2>
            <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant mt-1">
              รองรับ PDF, JPG, PNG (≤ 5 MB) • ระบบตรวจไฟล์ซ้ำ (BR-01) และอ่าน QR/OCR อัตโนมัติ
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="font-label text-[12px] font-semibold text-light-on-surface"
              htmlFor="submit-type"
            >
              ประเภทการยื่นคำขอ
            </label>
            <select
              id="submit-type"
              value={submitType}
              onChange={(e) =>
                setSubmitType(
                  e.target.value as 'สหกิจศึกษา' | 'เทียบโอน CAT'
                )
              }
              className="px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary"
            >
              <option value="สหกิจศึกษา">
                รับรองชั่วโมงสหกิจศึกษา (เตรียมความพร้อม / วิชาการ)
              </option>
              <option value="เทียบโอน CAT">
                ขอเทียบโอนหน่วยกิต (CAT / Credit Bank)
              </option>
            </select>
          </div>

          <div className="border-2 border-dashed border-light-outline-variant rounded-xl p-5 sm:p-6 bg-light-surface-container-low flex flex-col items-center text-center gap-3">
            <CloudUpload
              className="w-9 h-9 text-light-primary"
              aria-hidden="true"
            />
            <div className="max-w-full">
              <p className="font-label text-[14px] font-semibold text-light-on-surface">
                เลือกไฟล์ Certificate หรือลากมาวางที่นี่
              </p>
              <p className="font-body text-[13px] sm:text-[14px] text-light-on-surface-variant break-all">
                ไฟล์ที่เลือก: {uploadedFileName} (1.4 MB)
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={triggerOcrSimulation}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <ScanLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>จำลองอัปโหลด &amp; สแกน OCR อัตโนมัติ</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface hover:bg-light-surface-container font-label text-[13px] font-semibold text-light-on-surface transition-colors cursor-pointer"
              >
                <span>เลือกไฟล์จากเครื่อง</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="font-label text-[12px] font-semibold text-light-on-surface"
              htmlFor="verify-url-input"
            >
              หรือระบุ Verify URL จากผู้ให้บริการ
            </label>
            <input
              id="verify-url-input"
              type="url"
              value={verifyUrl}
              onChange={(e) => setVerifyUrl(e.target.value)}
              className="px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface font-mono text-[13px] font-medium text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>
        </article>

        <article className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-title text-[17px] sm:text-[18px] leading-[26px] font-semibold text-light-on-surface">
                2. ผลตรวจความแท้ &amp; ข้อมูลจาก OCR
              </h2>
              <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant mt-1">
                ตรวจสอบความถูกต้องของข้อมูลก่อนยืนยันส่งเข้าคิวตรวจ
              </p>
            </div>
            {ocrScanned ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-semibold whitespace-nowrap shrink-0">
                <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>QR Valid • ไม่ซ้ำ</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[12px] font-semibold whitespace-nowrap shrink-0">
                <span>รอสแกนเอกสาร</span>
              </span>
            )}
          </div>

          {ocrScanned ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ชื่อผู้เรียน (OCR)
                  </label>
                  <input
                    type="text"
                    value={ocrName}
                    onChange={(e) => setOcrName(e.target.value)}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ผู้ให้บริการ (Trusted Issuer)
                  </label>
                  <input
                    type="text"
                    value={ocrIssuer}
                    onChange={(e) => setOcrIssuer(e.target.value)}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ชื่อรายวิชา / คอร์ส
                  </label>
                  <input
                    type="text"
                    value={ocrCourse}
                    onChange={(e) => setOcrCourse(e.target.value)}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    จำนวนชั่วโมง
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={ocrHours}
                    onChange={(e) => setOcrHours(Number(e.target.value))}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    หมวดชั่วโมงที่ขอรับรอง
                  </label>
                  <select
                    value={ocrCategory}
                    onChange={(e) => setOcrCategory(e.target.value)}
                    disabled={submitType === 'เทียบโอน CAT'}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface font-body text-[14px] text-light-on-surface disabled:bg-light-surface-container-low"
                  >
                    <option value="เตรียมความพร้อม (ออนไลน์)">
                      เตรียมความพร้อม (ออนไลน์)
                    </option>
                    <option value="วิชาการ (ออนไลน์)">วิชาการ (ออนไลน์)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-success-container text-on-success-container font-body text-[13px] sm:text-[14px] flex items-start sm:items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span>
                  ชื่อผู้เรียนตรงกับ BUU SSO • ไม่พบประวัติการยื่นซ้ำ •{' '}
                  {matchedStandard
                    ? 'พบในตาราง Mapping มาตรฐาน (เตรียมความพร้อม)'
                    : 'พร้อมส่งเจ้าหน้าที่ตรวจสอบความแท้'}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-light-surface-container mt-auto">
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>ยืนยันยื่นเกียรติบัตร</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 min-h-48 flex flex-col items-center justify-center text-center p-6 bg-light-surface-container-low rounded-xl border border-light-outline-variant gap-2">
              <QrCode
                className="w-8 h-8 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-body text-[14px] text-light-on-surface-variant max-w-sm">
                กดปุ่ม &quot;จำลองอัปโหลด &amp; สแกน OCR อัตโนมัติ&quot; เพื่อดูผลอ่านข้อมูลและตรวจ QR Code
              </p>
            </div>
          )}
        </article>
      </section>
    );
  }

  // activeTab === 'history'
  return (
    <>
      <section className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              ประวัติการยื่นเกียรติบัตรและคำร้อง (UC-06, UC-08)
            </h2>
            <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
              หากเอกสารถูกตีกลับ สามารถอัปโหลดหลักฐานใหม่ในคำขอเดิม หรือยื่นขอทบทวนผลได้
            </p>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-light-surface-container">
          {myCerts.map((item) => (
            <div key={item.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[13px] font-medium text-light-on-surface tabular-nums">
                  {item.id}
                </span>
                <StatusBadge status={item.status} />
              </div>
              <div>
                <p className="font-body text-[14px] text-light-on-surface font-medium">
                  {item.course}
                </p>
                <p className="font-label text-[12px] text-light-on-surface-variant mt-0.5">
                  {item.issuer} • {item.category} •{' '}
                  <span className="tabular-nums">{item.hours} ชม.</span>
                </p>
              </div>
              {item.reason && (
                <p className="font-body text-[13px] text-light-on-surface-variant bg-light-surface-container-low p-2.5 rounded-lg">
                  {item.reason}
                </p>
              )}
              <div>
                {item.status === 'ตีกลับแก้ไข' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResubmitTarget(item);
                      setResubmitUrl(
                        item.verifyUrl || 'https://thaimooc.org/verify/TM-69-51084'
                      );
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:opacity-90 cursor-pointer"
                  >
                    แก้ไขส่งใหม่
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAppealCertId(item.id);
                      setAppealText('');
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface hover:bg-light-surface-container font-label text-[13px] font-semibold text-light-on-surface transition-colors cursor-pointer"
                  >
                    ยื่นขอทบทวน
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop / Tablet Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  เลขที่คำขอ
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  รายวิชา / ผู้ออก
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  ชั่วโมง
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  สถานะ / เหตุผล
                </th>
                <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                  การดำเนินการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container">
              {myCerts.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-light-surface-container-low transition-colors"
                >
                  <td className="px-4 py-4 font-mono text-[13px] font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-body text-[14px] text-light-on-surface font-medium">
                      {item.course}
                    </p>
                    <p className="font-label text-[11px] font-medium text-light-on-surface-variant">
                      {item.issuer} • {item.category}
                    </p>
                  </td>
                  <td className="px-4 py-4 font-body text-[14px] tabular-nums whitespace-nowrap">
                    {item.hours} ชม.
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1">
                      <div>
                        <StatusBadge status={item.status} />
                      </div>
                      {item.reason && (
                        <span className="font-body text-[13px] text-light-on-surface-variant">
                          {item.reason}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right whitespace-nowrap">
                    {item.status === 'ตีกลับแก้ไข' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setResubmitTarget(item);
                          setResubmitUrl(
                            item.verifyUrl || 'https://thaimooc.org/verify/TM-69-51084'
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                      >
                        แก้ไขส่งใหม่
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAppealCertId(item.id);
                          setAppealText('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface hover:bg-light-surface-container font-label text-[12px] font-semibold text-light-on-surface transition-colors cursor-pointer"
                      >
                        ยื่นขอทบทวน
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(appealCertId)}
        title={`ยื่นคำร้องขอทบทวนผลการพิจารณา (${appealCertId ?? ''})`}
        onClose={() => setAppealCertId(null)}
      >
        <div className="flex flex-col gap-3">
          <label className="font-label text-[12px] font-semibold text-light-on-surface">
            เหตุผลและหลักฐานประกอบเพิ่มเติม
          </label>
          <textarea
            rows={3}
            value={appealText}
            onChange={(e) => setAppealText(e.target.value)}
            placeholder="ระบุเหตุผลที่ขอทบทวนหรือแนบลิงก์เอกสารชี้แจง..."
            className="px-3 py-2 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary"
          />
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAppealCertId(null)}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-label text-[12px] font-semibold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={() => {
                if (!appealCertId) return;
                onSubmitAppeal(
                  appealCertId,
                  appealText.trim() ||
                    'ขอทบทวนผลการพิจารณาเกียรติบัตรพร้อมหลักฐานยืนยันเพิ่มเติม'
                );
                setAppealCertId(null);
              }}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[12px] font-semibold cursor-pointer"
            >
              ส่งคำร้องขอทบทวน
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(resubmitTarget)}
        title={`แก้ไขและอัปโหลดหลักฐานใหม่ (${resubmitTarget?.id ?? ''})`}
        onClose={() => setResubmitTarget(null)}
      >
        <div className="flex flex-col gap-4">
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-[13px]">
            <strong>เหตุผลที่ถูกตีกลับ:</strong> {resubmitTarget?.reason}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface">
              Verify URL สำหรับยืนยันความแท้
            </label>
            <input
              type="url"
              value={resubmitUrl}
              onChange={(e) => setResubmitUrl(e.target.value)}
              className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-mono text-[13px] text-light-on-surface"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface">
              แนบภาพหน้าจอหรือไฟล์ PDF ที่มี QR Code
            </label>
            <input
              type="text"
              value={resubmitFile}
              onChange={(e) => setResubmitFile(e.target.value)}
              className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px] text-light-on-surface"
            />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setResubmitTarget(null)}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-label text-[12px] font-semibold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={() => {
                if (!resubmitTarget) return;
                onResubmitCert(resubmitTarget.id, resubmitUrl, resubmitFile);
                setResubmitTarget(null);
              }}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[12px] font-semibold cursor-pointer"
            >
              ยืนยันส่งเข้าคิวตรวจใหม่
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
