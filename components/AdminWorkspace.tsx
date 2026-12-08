'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type {
  RbacUser,
  TrustedIssuer,
  AuditLogEntry,
} from '@/lib/cwie-data';
import { Modal } from './UiPrimitives';

const AVAILABLE_ROLES = [
  'ผู้บริหาร / คณบดี',
  'อาจารย์ผู้ประสานงาน',
  'เจ้าหน้าที่สหกิจศึกษา',
  'ผู้ดูแลระบบส่วนกลาง',
];

export function AdminWorkspace({
  activeTab,
  rbacUsers,
  issuers,
  auditLogs,
  onSyncSso,
  onUpdateUserRoles,
  onToggleIssuer,
  onAddIssuer,
}: {
  activeTab: string;
  rbacUsers: RbacUser[];
  issuers: TrustedIssuer[];
  auditLogs: AuditLogEntry[];
  onSyncSso: () => void;
  onUpdateUserRoles: (userId: string, roles: string[]) => void;
  onToggleIssuer: (issuerId: string) => void;
  onAddIssuer: (issuer: Omit<TrustedIssuer, 'id'>) => void;
}) {
  const [editingUser, setEditingUser] = useState<RbacUser | null>(null);
  const [draftRoles, setDraftRoles] = useState<string[]>([]);

  const [addIssuerOpen, setAddIssuerOpen] = useState(false);
  const [issuerName, setIssuerName] = useState('');
  const [issuerUrl, setIssuerUrl] = useState('');
  const [issuerOcr, setIssuerOcr] = useState('Template Standard-v1');

  const [auditSearch, setAuditSearch] = useState('');

  if (activeTab === 'rbac') {
    return (
      <>
        <section className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                จัดการบัญชีผู้ใช้งานและสิทธิ์ RBAC
              </h2>
              <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                เชื่อมต่อ BUU SSO • รองรับผู้ใช้ 1 คนมีหลาย Role ได้ (เช่น เป็นทั้งอาจารย์และผู้บริหาร)
              </p>
            </div>
            <button
              type="button"
              onClick={onSyncSso}
              className="w-full sm:w-auto px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              ซิงค์ BUU SSO
            </button>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-light-surface-container">
            {rbacUsers.map((user) => (
              <div key={user.id} className="p-4 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-body text-[14px] font-medium text-light-on-surface">
                      {user.name}
                    </p>
                    <p className="font-mono text-[12px] text-light-on-surface-variant">
                      {user.email}
                    </p>
                  </div>
                  <span className="text-success font-label text-[12px] font-semibold shrink-0">
                    {user.active ? 'เปิดใช้งาน' : 'ระงับชั่วคราว'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {user.roles.map((r, idx) => (
                    <span
                      key={r}
                      className={`px-2 py-0.5 rounded-full font-label text-[11px] font-medium ${
                        idx === 0
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-body text-[13px] text-light-on-surface-variant">
                    {user.scope}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUser(user);
                      setDraftRoles(user.roles);
                    }}
                    className="font-label text-[12px] font-semibold text-light-primary hover:underline px-2 py-1.5 cursor-pointer"
                  >
                    แก้ไขบทบาท
                  </button>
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
                    บัญชีผู้ใช้ (BUU SSO)
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    บทบาทที่ได้รับ (Multi-Role)
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    ขอบเขตสาขา
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    สถานะ
                  </th>
                  <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container font-body text-[14px]">
                {rbacUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-light-surface-container-low transition-colors"
                  >
                    <td className="px-4 py-3">
                      {user.name} ({user.email})
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {user.roles.map((r, idx) => (
                          <span
                            key={r}
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-medium ${
                              idx === 0
                                ? 'bg-light-primary-container text-light-on-primary-container'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                            }`}
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">{user.scope}</td>
                    <td className="px-4 py-3">
                      <span className="text-success font-label text-[12px] font-semibold">
                        {user.active ? 'เปิดใช้งาน' : 'ระงับชั่วคราว'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser(user);
                          setDraftRoles(user.roles);
                        }}
                        className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
                      >
                        แก้ไขบทบาท
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Modal
          open={Boolean(editingUser)}
          title={`แก้ไขสิทธิ์ Multi-Role: ${editingUser?.name ?? ''}`}
          onClose={() => setEditingUser(null)}
        >
          <div className="flex flex-col gap-3">
            <p className="font-body text-[14px] text-light-on-surface-variant">
              เลือกบทบาทที่ต้องการมอบหมายให้บัญชี {editingUser?.email}
            </p>
            <div className="flex flex-col gap-2">
              {AVAILABLE_ROLES.map((roleName) => {
                const checked = draftRoles.includes(roleName);
                return (
                  <label
                    key={roleName}
                    className="flex items-center gap-2.5 p-3 min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface-container-low cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setDraftRoles((prev) =>
                          prev.includes(roleName)
                            ? prev.filter((item) => item !== roleName)
                            : [...prev, roleName]
                        );
                      }}
                      className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-[14px] text-light-on-surface">
                      {roleName}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-label text-[12px] font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingUser || draftRoles.length === 0) return;
                  onUpdateUserRoles(editingUser.id, draftRoles);
                  setEditingUser(null);
                }}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[12px] font-semibold cursor-pointer"
              >
                บันทึกสิทธิ์ RBAC
              </button>
            </div>
          </div>
        </Modal>
      </>
    );
  }

  if (activeTab === 'issuers') {
    return (
      <>
        <section className="bg-light-surface border border-light-outline-variant rounded-xl p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
              แหล่งผู้ออก Certificate ที่รับรอง (Trusted Issuer Whitelist)
            </h2>
            <button
              type="button"
              onClick={() => setAddIssuerOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] sm:text-[12px] font-semibold hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>เพิ่มผู้ให้บริการ</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {issuers.map((iss) => (
              <article
                key={iss.id}
                className="p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-title text-[16px] font-semibold text-light-on-surface">
                    {iss.name}
                  </strong>
                  <button
                    type="button"
                    onClick={() => onToggleIssuer(iss.id)}
                    className={`px-2.5 py-1 rounded-full font-label text-[11px] font-medium cursor-pointer ${
                      iss.whitelisted
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                    }`}
                  >
                    {iss.whitelisted ? 'Whitelist' : 'ปิดใช้งาน'}
                  </button>
                </div>
                <span className="font-mono text-[13px] font-medium text-light-on-surface-variant break-all">
                  {iss.verifyPattern}
                </span>
                <span className="font-label text-[11px] font-medium text-light-primary">
                  {iss.ocrTemplate}
                </span>
              </article>
            ))}
          </div>
        </section>

        <Modal
          open={addIssuerOpen}
          title="เพิ่มแหล่งผู้ออก Certificate (Trusted Issuer)"
          onClose={() => setAddIssuerOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!issuerName.trim() || !issuerUrl.trim()) return;
              onAddIssuer({
                name: issuerName.trim(),
                verifyPattern: issuerUrl.trim(),
                ocrTemplate: issuerOcr.trim(),
                whitelisted: true,
              });
              setIssuerName('');
              setIssuerUrl('');
              setAddIssuerOpen(false);
            }}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                ชื่อผู้ให้บริการ
              </label>
              <input
                type="text"
                required
                placeholder="เช่น edX / Google Career Certificates"
                value={issuerName}
                onChange={(e) => setIssuerName(e.target.value)}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[14px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                Verify URL Pattern
              </label>
              <input
                type="text"
                required
                placeholder="https://courses.edx.org/certificates/*"
                value={issuerUrl}
                onChange={(e) => setIssuerUrl(e.target.value)}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-mono text-[13px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-[12px] font-semibold text-light-on-surface">
                OCR Rule Template
              </label>
              <input
                type="text"
                value={issuerOcr}
                onChange={(e) => setIssuerOcr(e.target.value)}
                className="px-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-label text-[13px]"
              />
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddIssuerOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-label text-[12px] font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[12px] font-semibold cursor-pointer"
              >
                บันทึก Whitelist
              </button>
            </div>
          </form>
        </Modal>
      </>
    );
  }

  // activeTab === 'audit'
  const filteredLogs = auditLogs.filter(
    (log) =>
      log.actor.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.detail.toLowerCase().includes(auditSearch.toLowerCase())
  );

  return (
    <section className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
          ประวัติการดำเนินงานและการเข้าถึงข้อมูล PDPA (Audit Log)
        </h2>
        <div className="relative w-full sm:w-auto">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={auditSearch}
            onChange={(e) => setAuditSearch(e.target.value)}
            placeholder="ค้นหาผู้ดำเนินการหรือเหตุการณ์..."
            className="w-full sm:w-64 pl-9 pr-3 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant font-body text-[13px] focus:outline-none focus:border-light-primary"
          />
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-light-surface-container">
        {filteredLogs.map((log) => (
          <div key={log.id} className="p-4 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[12px] font-semibold text-light-primary">
                {log.action}
              </span>
              <span className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
                {log.timestamp}
              </span>
            </div>
            <p className="font-body text-[14px] text-light-on-surface font-medium">
              {log.actor}
            </p>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              {log.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                วัน-เวลา
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                ผู้ดำเนินการ
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                เหตุการณ์ (Action)
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                รายละเอียด
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-surface-container font-body text-[14px]">
            {filteredLogs.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-light-surface-container-low transition-colors"
              >
                <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                  {log.timestamp}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{log.actor}</td>
                <td className="px-4 py-3 font-mono text-[13px] font-medium whitespace-nowrap">
                  {log.action}
                </td>
                <td className="px-4 py-3">{log.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
