'use client';

import { useState } from 'react';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { ROLES, type RoleId } from '@/lib/cwie-data';
import { AppHeader } from './AppHeader';
import { AppFooter, Modal } from './UiPrimitives';
import { RoleIcon } from './StatusBadge';

export function LoginScreen({
  initialRole = 'student',
  onLoginSuccess,
}: {
  initialRole?: RoleId;
  onLoginSuccess: (roleId: RoleId) => void;
}) {
  const [selectedRole, setSelectedRole] = useState<RoleId>(initialRole);
  const currentRoleDef =
    ROLES.find((r) => r.id === selectedRole) ?? ROLES[0];

  const [username, setUsername] = useState(currentRoleDef.ssoUser);
  const [password, setPassword] = useState('buu-demo-2569');
  const [showPassword, setShowPassword] = useState(false);
  const [pdpaChecked, setPdpaChecked] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [pdpaModalOpen, setPdpaModalOpen] = useState(false);

  const handlePickRole = (roleId: RoleId) => {
    setSelectedRole(roleId);
    const def = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
    setUsername(def.ssoUser);
    setNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdpaChecked) {
      setNotice('กรุณากดรับทราบ Privacy Notice (PDPA) ก่อนเข้าสู่ระบบ');
      return;
    }
    setNotice(`ยืนยันตัวตนสำเร็จ (${currentRoleDef.label})`);
    setTimeout(() => {
      onLoginSuccess(selectedRole);
    }, 350);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <AppHeader isLoginView />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <section className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-2xl p-5 sm:p-8 flex flex-col gap-5 sm:gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface">
              เข้าสู่ระบบ
            </h1>
            <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
              ยืนยันตัวตนผ่าน BUU SSO เพื่อใช้งานระบบตรวจสอบเกียรติบัตร
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                เลือกบทบาทเพื่อเข้าสู่ระบบ
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ROLES.map((role) => {
                  const isActive = role.id === selectedRole;
                  const isAdmin = role.id === 'admin';
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handlePickRole(role.id)}
                      className={`${
                        isAdmin ? 'sm:col-span-2 sm:justify-center ' : ''
                      }inline-flex items-center gap-2 px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border font-label text-[12px] leading-4 font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'border-light-primary bg-light-primary-container text-light-on-primary-container'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      <RoleIcon name={role.icon} className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {isAdmin ? 'ผู้ดูแลระบบส่วนกลาง' : role.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sso-username"
                className="font-label text-[12px] leading-4 font-semibold text-light-on-surface"
              >
                บัญชีผู้ใช้ BUU SSO
              </label>
              <input
                id="sso-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="รหัสนิสิต หรืออีเมลบุคลากร"
                className="w-full px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg border border-light-outline-variant bg-light-surface font-mono text-[13px] leading-[18px] font-medium text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="sso-password"
                  className="font-label text-[12px] leading-4 font-semibold text-light-on-surface"
                >
                  รหัสผ่าน
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      'กรุณาติดต่อสำนักคอมพิวเตอร์ ม.บูรพา เพื่อรีเซ็ตรหัสผ่าน'
                    )
                  }
                  className="font-label text-[11px] leading-[14px] font-medium text-light-primary hover:underline cursor-pointer"
                >
                  ลืมรหัสผ่าน?
                </button>
              </div>
              <div className="relative">
                <input
                  id="sso-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] sm:min-h-0 pr-11 rounded-lg border border-light-outline-variant bg-light-surface font-body text-[14px] leading-[21px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="แสดงหรือซ่อนรหัสผ่าน"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-1 cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={pdpaChecked}
                onChange={(e) => setPdpaChecked(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                รับทราบ{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setPdpaModalOpen(true);
                  }}
                  className="text-light-primary hover:underline font-medium cursor-pointer"
                >
                  Privacy Notice (PDPA)
                </button>
              </span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold hover:opacity-90 transition-opacity mt-1 cursor-pointer"
            >
              <span>เข้าสู่ระบบด้วย BUU SSO</span>
            </button>
          </form>

          {notice && (
            <div className="p-3 rounded-lg bg-success-container text-on-success-container font-body text-[14px] flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </span>
              <button
                type="button"
                onClick={() => onLoginSuccess(selectedRole)}
                className="font-label text-[12px] font-semibold underline shrink-0 cursor-pointer"
              >
                เข้าสู่ระบบ →
              </button>
            </div>
          )}
        </section>
      </main>

      <AppFooter minimal />

      <Modal
        open={pdpaModalOpen}
        title="นโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA Privacy Notice)"
        onClose={() => setPdpaModalOpen(false)}
      >
        <p className="font-body text-[14px] leading-[21px] text-light-on-surface">
          มหาวิทยาลัยบูรพาจัดเก็บข้อมูลเกียรติบัตร เลขที่เอกสาร และประวัติการเทียบโอนของท่านเพื่อใช้ในการรับรองชั่วโมงสหกิจศึกษาและการเทียบโอนหน่วยกิต (CAT) เท่านั้น โดยมีการบันทึกประวัติการเข้าถึงข้อมูล (Audit Log) ตามมาตรฐาน PDPA
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              setPdpaChecked(true);
              setPdpaModalOpen(false);
            }}
            className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-lg bg-light-primary text-light-on-primary font-label text-[13px] font-semibold cursor-pointer"
          >
            รับทราบและยินยอม
          </button>
        </div>
      </Modal>
    </div>
  );
}
