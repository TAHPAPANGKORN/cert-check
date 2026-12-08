'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, LogOut, RotateCcw } from 'lucide-react';
import { ROLES, type RoleDefinition, type RoleId } from '@/lib/cwie-data';
import { RoleIcon } from './StatusBadge';

export function AppHeader({
  currentRole,
  isLoginView = false,
  onSelectRole,
  onGoToLogin,
  onResetDemo,
}: {
  currentRole?: RoleDefinition;
  isLoginView?: boolean;
  onSelectRole?: (roleId: RoleId) => void;
  onGoToLogin?: () => void;
  onResetDemo?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="bg-navy-header text-on-navy-header sticky top-0 z-30 border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onSelectRole?.('student')}
            className="flex items-center gap-1.5 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded cursor-pointer min-h-[40px]"
          >
            <span className="font-headline text-[17px] sm:text-[18px] leading-[26px] font-semibold tracking-tight text-on-navy-header whitespace-nowrap">
              BUU|CWIE
            </span>
          </button>
          <span
            className="hidden md:inline-block h-5 w-px bg-light-outline opacity-40 shrink-0"
            aria-hidden="true"
          />
          <p className="hidden md:block font-body text-[14px] leading-[21px] text-light-inverse-on-surface truncate">
            ระบบบริหารจัดการสหกิจศึกษาและตรวจสอบเกียรติบัตร (MOOC &amp; CAT)
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap">
            ปีการศึกษาปัจจุบัน 2569
          </span>
          <span className="hidden lg:inline-flex items-center px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] leading-4 font-semibold whitespace-nowrap">
            คณะวิทยาการสารสนเทศ
          </span>

          {!isLoginView && currentRole && (
            <div className="relative sm:pl-2 sm:border-l sm:border-light-outline" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="เมนูผู้ใช้งานและสลับบทบาท"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 min-h-[40px] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
                  {currentRole.initials}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="font-label text-[12px] font-semibold text-on-navy-header leading-tight whitespace-nowrap">
                    {currentRole.userName}
                  </span>
                  <span className="font-label text-[11px] font-medium text-light-inverse-primary leading-tight whitespace-nowrap">
                    {currentRole.headerRoleSubtitle}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-light-inverse-primary transition-transform ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-72 bg-light-surface text-light-on-surface border border-light-outline-variant rounded-xl shadow-lg py-2 z-50"
                >
                  <div className="px-4 py-2 border-b border-light-surface-container">
                    <p className="font-label text-[12px] font-semibold text-light-on-surface">
                      {currentRole.userName}
                    </p>
                    <p className="font-label text-[11px] text-light-on-surface-variant">
                      สลับบทบาทผู้ใช้งาน (Role Demo)
                    </p>
                  </div>
                  <div className="py-1">
                    {ROLES.map((role) => {
                      const active = role.id === currentRole.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelectRole?.(role.id);
                            setMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 min-h-[44px] sm:min-h-0 text-left flex items-center gap-2.5 font-label text-[13px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-light-primary-container text-light-on-primary-container font-semibold'
                              : 'text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          <RoleIcon name={role.icon} className="w-4 h-4 shrink-0" />
                          <span className="truncate">{role.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-light-surface-container mt-1 pt-1">
                    {onResetDemo && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onResetDemo();
                          setMenuOpen(false);
                        }}
                        className="w-full px-4 py-2.5 min-h-[44px] sm:min-h-0 text-left flex items-center gap-2.5 font-label text-[13px] text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>รีเซ็ตข้อมูลจำลองทั้งหมด</span>
                      </button>
                    )}
                    {onGoToLogin && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onGoToLogin();
                          setMenuOpen(false);
                        }}
                        className="w-full px-4 py-2.5 min-h-[44px] sm:min-h-0 text-left flex items-center gap-2.5 font-label text-[13px] text-light-error hover:bg-light-error-container/40 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>ออกจากระบบ / หน้า BUU SSO</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
