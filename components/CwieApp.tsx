'use client';

import { useState, useEffect, useCallback } from 'react';
import { Upload, Download, BadgeCheck } from 'lucide-react';
import {
  ROLES,
  INITIAL_SUBMISSIONS,
  INITIAL_CRITERIA,
  INITIAL_MAPPINGS,
  INITIAL_APPEALS,
  INITIAL_STUDENT_PROGRESS,
  INITIAL_RBAC_USERS,
  INITIAL_ISSUERS,
  INITIAL_AUDIT_LOGS,
  formatThaiTimestampNow,
  type RoleId,
  type CertStatus,
  type Submission,
  type CriteriaConfig,
  type MappingCourse,
  type AppealRequest,
  type StudentProgressRecord,
  type RbacUser,
  type TrustedIssuer,
  type AuditLogEntry,
} from '@/lib/cwie-data';
import { AppHeader } from './AppHeader';
import { AppFooter, Toast } from './UiPrimitives';
import { RoleIcon } from './StatusBadge';
import { LoginScreen } from './LoginScreen';
import { StudentWorkspace } from './StudentWorkspace';
import { OfficerWorkspace } from './OfficerWorkspace';
import { ReviewerWorkspace } from './ReviewerWorkspace';
import { ExecutiveWorkspace } from './ExecutiveWorkspace';
import { AdminWorkspace } from './AdminWorkspace';

interface PersistedState {
  activeRole: RoleId;
  activeTab: string;
  selectedCertId: string;
  finalSignedOff: boolean;
  submissions: Submission[];
  criteria: CriteriaConfig;
  mappings: MappingCourse[];
  appeals: AppealRequest[];
  studentProgress: StudentProgressRecord[];
  rbacUsers: RbacUser[];
  issuers: TrustedIssuer[];
  auditLogs: AuditLogEntry[];
}

const STORAGE_KEY = 'buu_cwie_certverify_v1';

function getInitialState(defaultRole: RoleId = 'student'): PersistedState {
  const roleDef = ROLES.find((r) => r.id === defaultRole) ?? ROLES[0];
  return {
    activeRole: roleDef.id,
    activeTab: roleDef.tabs[0].id,
    selectedCertId: 'CERT-2569-0142',
    finalSignedOff: false,
    submissions: INITIAL_SUBMISSIONS,
    criteria: INITIAL_CRITERIA,
    mappings: INITIAL_MAPPINGS,
    appeals: INITIAL_APPEALS,
    studentProgress: INITIAL_STUDENT_PROGRESS,
    rbacUsers: INITIAL_RBAC_USERS,
    issuers: INITIAL_ISSUERS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

export function CwieApp({
  initialMode = 'workspace',
  initialRole = 'student',
}: {
  initialMode?: 'workspace' | 'login';
  initialRole?: RoleId;
}) {
  const [mode, setMode] = useState<'workspace' | 'login'>(initialMode);
  const [state, setState] = useState<PersistedState>(() =>
    getInitialState(initialRole)
  );
  const [hydrated, setHydrated] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (parsed && Array.isArray(parsed.submissions) && parsed.activeRole) {
            setState((prev) => ({
              ...prev,
              ...parsed,
            }));
          }
        }
      } catch {
        // ignore corrupted storage
      } finally {
        if (active) setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const currentRole =
    ROLES.find((r) => r.id === state.activeRole) ?? ROLES[0];

  const appendAudit = (
    prevLogs: AuditLogEntry[],
    actor: string,
    action: string,
    detail: string
  ): AuditLogEntry[] => [
    {
      id: `LOG-${Date.now()}`,
      timestamp: formatThaiTimestampNow(),
      actor,
      action,
      detail,
    },
    ...prevLogs,
  ];

  const switchRole = (roleId: RoleId) => {
    const target = ROLES.find((r) => r.id === roleId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      activeRole: target.id,
      activeTab: target.tabs[0].id,
    }));
  };

  const switchTab = (tabId: string) => {
    setState((prev) => ({ ...prev, activeTab: tabId }));
  };

  const handleLoginSuccess = (roleId: RoleId) => {
    const target = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
    setState((prev) => ({
      ...prev,
      activeRole: target.id,
      activeTab: target.tabs[0].id,
      auditLogs: appendAudit(
        prev.auditLogs,
        `${target.userName} (${target.shortLabel})`,
        'SSO_LOGIN',
        `เข้าสู่ระบบผ่าน BUU SSO พร้อมรับทราบ PDPA Privacy Notice`
      ),
    }));
    setMode('workspace');
    showToast(`เข้าสู่ระบบสำเร็จในบทบาท: ${target.label}`);
  };

  const handleResetDemo = () => {
    const fresh = getInitialState(state.activeRole);
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('รีเซ็ตข้อมูลจำลองกลับสู่ค่าเริ่มต้นแล้ว');
  };

  // --- Workflow Actions ---
  const handleSubmitCert = (payload: {
    type: 'สหกิจศึกษา' | 'เทียบโอน CAT';
    course: string;
    issuer: string;
    hours: number;
    verifyUrl: string;
    fileName?: string;
    category: string;
  }) => {
    const nextNum = 149 + state.submissions.length - 5;
    const newId = `CERT-2569-0${nextNum}`;
    const newEntry: Submission = {
      id: newId,
      studentId: '67160072',
      studentName: 'นาย ปภังกร ปิจจวงค์',
      major: 'CS',
      course: payload.course,
      issuer: payload.issuer,
      category: payload.category,
      type: payload.type,
      hours: payload.hours,
      date: '8 ธ.ค. 2569',
      qrStatus: 'QR Valid',
      flag: null,
      status: 'รอตรวจ',
      verifyUrl: payload.verifyUrl,
      reason: '',
      fileName: payload.fileName,
    };

    setState((prev) => ({
      ...prev,
      submissions: [newEntry, ...prev.submissions],
      selectedCertId: newId,
      activeTab: 'history',
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ปภังกร ปิจจวงค์ (Student)',
        'CERT_SUBMIT',
        `ยื่นคำขอ ${newId} (${payload.course} • ${payload.hours} ชม.)`
      ),
    }));
    showToast(`ยื่นคำขอ ${newId} สำเร็จ (แจ้งเตือนอีเมลนิสิตแล้ว)`);
  };

  const handleResubmitCert = (
    id: string,
    verifyUrl: string,
    fileName?: string
  ) => {
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'รอตรวจ',
              qrStatus: 'QR Valid',
              flag: null,
              verifyUrl,
              fileName: fileName || item.fileName,
              reason: 'อัปโหลดหลักฐาน Verify URL ใหม่เรียบร้อย',
            }
          : item
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ปภังกร ปิจจวงค์ (Student)',
        'CERT_RESUBMIT',
        `ส่งหลักฐานเพิ่มเติมสำหรับ ${id} เข้าคิวตรวจใหม่`
      ),
    }));
    showToast(`ส่งเอกสาร ${id} เข้าคิวตรวจสอบใหม่แล้ว`);
  };

  const handleSubmitAppeal = (certId: string, reason: string) => {
    const appealId = `APPEAL-2569-00${state.appeals.length + 4}`;
    const newAppeal: AppealRequest = {
      id: appealId,
      studentId: '67160072',
      studentName: 'นาย ปภังกร ปิจจวงค์',
      major: 'CS',
      certId,
      description: `ขอทบทวนผลการพิจารณา ${certId}: ${reason}`,
      note: 'ทุกการปลดล็อก/แก้ไขจะถูกบันทึกประวัติก่อน-หลังลงใน Audit Log',
      status: 'รอพิจารณา',
    };

    setState((prev) => ({
      ...prev,
      appeals: [newAppeal, ...prev.appeals],
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ปภังกร ปิจจวงค์ (Student)',
        'APPEAL_CREATE',
        `ยื่นคำร้องขอทบทวน ${appealId} สำหรับ ${certId}`
      ),
    }));
    showToast(`ส่งคำร้องขอทบทวนสำหรับ ${certId} ให้อาจารย์ผู้ประสานงานแล้ว`);
  };

  const handleOfficerDecision = (
    id: string,
    newStatus: CertStatus,
    reason: string
  ) => {
    const actionCode =
      newStatus === 'อนุมัติแล้ว'
        ? 'VERIFY_APPROVE'
        : newStatus === 'ตีกลับแก้ไข'
          ? 'VERIFY_RETURN'
          : 'FORWARD_REVIEWER';

    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((item) =>
        item.id === id
          ? {
              ...item,
              status: newStatus,
              reason:
                reason ||
                (newStatus === 'รอพิจารณาหลักสูตร'
                  ? 'ส่งต่ออาจารย์ผู้ประสานงานพิจารณา'
                  : ''),
            }
          : item
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'น.ส. พิมพ์ชนก (Officer)',
        actionCode,
        `${id} → ${newStatus}${reason ? ` (${reason})` : ''}`
      ),
    }));
    showToast(`บันทึกผลการพิจารณา ${id}: ${newStatus}`);
  };

  const handleSaveCriteria = (next: CriteriaConfig) => {
    setState((prev) => ({
      ...prev,
      criteria: next,
      auditLogs: appendAudit(
        prev.auditLogs,
        'น.ส. พิมพ์ชนก (Officer)',
        'UPDATE_CRITERIA',
        `ปรับเกณฑ์เตรียมความพร้อม ≥${next.prepMinHours} ชม. และวิชาการ ≥${next.academicMinHours} ชม.`
      ),
    }));
    showToast('บันทึกเกณฑ์ชั่วโมงประจำปีการศึกษา 2569 แล้ว');
  };

  const handleAddMapping = (course: Omit<MappingCourse, 'id'>) => {
    const newItem: MappingCourse = {
      id: `MAP-00${state.mappings.length + 1}`,
      ...course,
    };
    setState((prev) => ({
      ...prev,
      mappings: [...prev.mappings, newItem],
      auditLogs: appendAudit(
        prev.auditLogs,
        'น.ส. พิมพ์ชนก (Officer)',
        'ADD_MAPPING',
        `เพิ่มคอร์สมาตรฐาน ${course.courseTitle} (${course.hours} ชม.)`
      ),
    }));
    showToast(`เพิ่ม "${course.courseTitle}" ลงตารางมาตรฐานแล้ว`);
  };

  const handleImportReg = (count: number) => {
    setState((prev) => ({
      ...prev,
      auditLogs: appendAudit(
        prev.auditLogs,
        'น.ส. พิมพ์ชนก (Officer)',
        'IMPORT_REG_CSV',
        `นำเข้าข้อมูลนิสิต ${count} รายชื่อจากระบบ REG และกิจกรรมออนไซต์`
      ),
    }));
    showToast(`นำเข้าข้อมูลนิสิต ${count} รายชื่อจาก REG สำเร็จ`);
  };

  const handleExportCsv = () => {
    const headers = [
      'RequestID',
      'StudentID',
      'StudentName',
      'Major',
      'Course',
      'Issuer',
      'Type',
      'Category',
      'Hours',
      'Status',
      'VerifyURL',
    ];
    const rows = state.submissions.map((s) =>
      [
        s.id,
        s.studentId,
        s.studentName,
        s.major,
        `"${s.course.replaceAll('"', '""')}"`,
        s.issuer,
        s.type,
        s.category,
        s.hours,
        s.status,
        s.verifyUrl,
      ].join(',')
    );
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'REG_CWIE_2569.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setState((prev) => ({
      ...prev,
      auditLogs: appendAudit(
        prev.auditLogs,
        'น.ส. พิมพ์ชนก (Officer)',
        'EXPORT_REG_CSV',
        `ส่งออกไฟล์ REG_CWIE_2569.csv (${state.submissions.length} รายการ)`
      ),
    }));
    showToast('เตรียมไฟล์มาตรฐาน REG_CWIE_2569.csv พร้อมส่งออกเรียบร้อย');
  };

  const handleReviewerDecision = (id: string, newStatus: CertStatus) => {
    const reason =
      newStatus === 'อนุมัติแล้ว'
        ? 'ผ่านความเห็นชอบคณะกรรมการเทียบโอน'
        : 'เนื้อหาไม่สอดคล้องกับ CLO หลักสูตร';

    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((item) =>
        item.id === id ? { ...item, status: newStatus, reason } : item
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'ผศ.ดร. กิตติพงษ์ (Reviewer)',
        'CAT_REVIEW',
        `มติคณะกรรมการสำหรับ ${id}: ${newStatus}`
      ),
    }));
    showToast(`บันทึกมติคณะกรรมการสำหรับ ${id}: ${newStatus}`);
  };

  const handleApproveAppeal = (appealId: string) => {
    const target = state.appeals.find((a) => a.id === appealId);
    setState((prev) => ({
      ...prev,
      appeals: prev.appeals.map((a) =>
        a.id === appealId ? { ...a, status: 'อนุมัติแล้ว' } : a
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'ผศ.ดร. กิตติพงษ์ (Reviewer)',
        'UNLOCK_APPEAL',
        `อนุมัติคำร้อง ${appealId} (${target?.studentId ?? ''})`
      ),
    }));
    showToast('อนุมัติปลดล็อกและปรับปรุงชั่วโมงลง Audit Log เรียบร้อย');
  };

  const handleConfirmSignoff = () => {
    setState((prev) => ({
      ...prev,
      finalSignedOff: true,
      auditLogs: appendAudit(
        prev.auditLogs,
        'รศ.ดร. สุรชัย (Executive)',
        'EXECUTIVE_SIGNOFF',
        'ลงนามอนุมัติรับรองผลขั้นสุดท้ายและล็อกข้อมูลส่งออก REG (ปีการศึกษา 2569)'
      ),
    }));
    showToast('ลงนามรับรองผลขั้นสุดท้ายและล็อกข้อมูลส่งออก REG สำเร็จ');
  };

  const handleSyncSso = () => {
    setState((prev) => ({
      ...prev,
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ธนากร (Admin)',
        'SSO_SYNC',
        'ซิงค์รายชื่อบุคลากรและสิทธิ์ RBAC จาก BUU SSO สำเร็จ'
      ),
    }));
    showToast('ซิงค์รายชื่อบุคลากรจาก BUU SSO ล่าสุดแล้ว');
  };

  const handleUpdateUserRoles = (userId: string, roles: string[]) => {
    const target = state.rbacUsers.find((u) => u.id === userId);
    setState((prev) => ({
      ...prev,
      rbacUsers: prev.rbacUsers.map((u) =>
        u.id === userId ? { ...u, roles } : u
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ธนากร (Admin)',
        'RBAC_UPDATE',
        `ปรับบทบาทของ ${target?.email ?? userId} เป็น ${roles.join(', ')}`
      ),
    }));
    showToast(`อัปเดตสิทธิ์ RBAC ของ ${target?.name ?? ''} แล้ว`);
  };

  const handleToggleIssuer = (issuerId: string) => {
    const target = state.issuers.find((i) => i.id === issuerId);
    const nextState = !target?.whitelisted;
    setState((prev) => ({
      ...prev,
      issuers: prev.issuers.map((i) =>
        i.id === issuerId ? { ...i, whitelisted: nextState } : i
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ธนากร (Admin)',
        'ISSUER_TOGGLE',
        `${nextState ? 'เปิด' : 'ปิด'} Whitelist ผู้ให้บริการ ${target?.name ?? ''}`
      ),
    }));
    showToast(
      `${nextState ? 'เปิดใช้งาน' : 'ปิดใช้งาน'} ${target?.name ?? ''} แล้ว`
    );
  };

  const handleAddIssuer = (issuer: Omit<TrustedIssuer, 'id'>) => {
    const newIssuer: TrustedIssuer = {
      id: `ISS-00${state.issuers.length + 1}`,
      ...issuer,
    };
    setState((prev) => ({
      ...prev,
      issuers: [...prev.issuers, newIssuer],
      auditLogs: appendAudit(
        prev.auditLogs,
        'นาย ธนากร (Admin)',
        'ISSUER_ADD',
        `เพิ่มผู้ให้บริการ ${issuer.name} (${issuer.verifyPattern})`
      ),
    }));
    showToast(`เพิ่มผู้ให้บริการ ${issuer.name} ลง Whitelist แล้ว`);
  };

  if (mode === 'login') {
    return (
      <>
        <LoginScreen
          initialRole={state.activeRole}
          onLoginSuccess={handleLoginSuccess}
        />
        <Toast message={toastMsg} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <AppHeader
        currentRole={currentRole}
        onSelectRole={switchRole}
        onGoToLogin={() => setMode('login')}
        onResetDemo={handleResetDemo}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-5 sm:gap-6">
        {/* Clean Page Header */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="flex flex-col gap-1 min-w-0">
            <h1 className="font-headline text-[20px] sm:text-[24px] leading-7 sm:leading-8 font-bold text-light-on-surface text-balance">
              {currentRole.title}
            </h1>
            <p className="font-body text-[13px] sm:text-[14px] leading-[20px] sm:leading-[21px] text-light-on-surface-variant text-pretty">
              {currentRole.subtitle}
            </p>
          </div>
        </div>

        {/* Sub-tabs Navigation & Contextual Primary Action */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4">
          <div
            role="tablist"
            aria-label="เมนูย่อยตามบทบาท"
            className="w-full sm:w-auto flex items-center gap-1.5 bg-light-surface border border-light-outline-variant p-1.5 rounded-xl sm:rounded-full overflow-x-auto"
          >
            {currentRole.tabs.map((tab) => {
              const active = tab.id === state.activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg sm:rounded-full font-label text-[13px] sm:text-[14px] leading-5 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  <RoleIcon name={tab.icon} className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {state.activeRole === 'student' && (
              <button
                type="button"
                onClick={() => switchTab('submit')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>อัปโหลดเกียรติบัตรใหม่</span>
              </button>
            )}
            {state.activeRole === 'officer' && (
              <button
                type="button"
                onClick={() => switchTab('export')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ส่งออกข้อมูล REG / CAT</span>
              </button>
            )}
            {state.activeRole === 'executive' && (
              <button
                type="button"
                onClick={() => switchTab('signoff')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ไปหน้าลงนามรับรองผล</span>
              </button>
            )}
          </div>
        </div>

        {/* Role View Container */}
        <div className="flex flex-col gap-6">
          {state.activeRole === 'student' && (
            <StudentWorkspace
              activeTab={state.activeTab}
              submissions={state.submissions}
              criteria={state.criteria}
              mappings={state.mappings}
              onChangeTab={switchTab}
              onSubmitCert={handleSubmitCert}
              onResubmitCert={handleResubmitCert}
              onSubmitAppeal={handleSubmitAppeal}
              onToast={showToast}
            />
          )}

          {state.activeRole === 'officer' && (
            <OfficerWorkspace
              activeTab={state.activeTab}
              submissions={state.submissions}
              selectedCertId={state.selectedCertId}
              criteria={state.criteria}
              mappings={state.mappings}
              finalSignedOff={state.finalSignedOff}
              onSelectCert={(id) =>
                setState((prev) => ({ ...prev, selectedCertId: id }))
              }
              onDecision={handleOfficerDecision}
              onSaveCriteria={handleSaveCriteria}
              onAddMapping={handleAddMapping}
              onImportReg={handleImportReg}
              onExportCsv={handleExportCsv}
              onToast={showToast}
            />
          )}

          {state.activeRole === 'reviewer' && (
            <ReviewerWorkspace
              activeTab={state.activeTab}
              submissions={state.submissions}
              appeals={state.appeals}
              studentProgress={state.studentProgress}
              onReviewerDecision={handleReviewerDecision}
              onApproveAppeal={handleApproveAppeal}
            />
          )}

          {state.activeRole === 'executive' && (
            <ExecutiveWorkspace
              activeTab={state.activeTab}
              submissions={state.submissions}
              finalSignedOff={state.finalSignedOff}
              onConfirmSignoff={handleConfirmSignoff}
            />
          )}

          {state.activeRole === 'admin' && (
            <AdminWorkspace
              activeTab={state.activeTab}
              rbacUsers={state.rbacUsers}
              issuers={state.issuers}
              auditLogs={state.auditLogs}
              onSyncSso={handleSyncSso}
              onUpdateUserRoles={handleUpdateUserRoles}
              onToggleIssuer={handleToggleIssuer}
              onAddIssuer={handleAddIssuer}
            />
          )}
        </div>
      </main>

      <AppFooter />
      <Toast message={toastMsg} />
    </div>
  );
}
