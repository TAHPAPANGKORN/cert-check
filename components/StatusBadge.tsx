'use client';

import {
  CheckCircle2,
  AlertCircle,
  Forward,
  Clock,
  School,
  FileCheck2,
  Award,
  BarChart3,
  ShieldCheck,
  LayoutDashboard,
  Upload,
  History,
  Inbox,
  SlidersHorizontal,
  Download,
  Scale,
  Gavel,
  Activity,
  UserCog,
  BadgeCheck,
  FileText,
} from 'lucide-react';
import type { CertStatus } from '@/lib/cwie-data';

export function RoleIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'school':
      return <School className={className} aria-hidden="true" />;
    case 'fact_check':
      return <FileCheck2 className={className} aria-hidden="true" />;
    case 'grading':
      return <Award className={className} aria-hidden="true" />;
    case 'analytics':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'admin_panel_settings':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'dashboard':
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case 'upload_file':
      return <Upload className={className} aria-hidden="true" />;
    case 'history':
      return <History className={className} aria-hidden="true" />;
    case 'inbox':
      return <Inbox className={className} aria-hidden="true" />;
    case 'tune':
      return <SlidersHorizontal className={className} aria-hidden="true" />;
    case 'download':
      return <Download className={className} aria-hidden="true" />;
    case 'rule':
      return <Scale className={className} aria-hidden="true" />;
    case 'gavel':
      return <Gavel className={className} aria-hidden="true" />;
    case 'monitoring':
      return <Activity className={className} aria-hidden="true" />;
    case 'bar_chart':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'verified':
      return <BadgeCheck className={className} aria-hidden="true" />;
    case 'manage_accounts':
      return <UserCog className={className} aria-hidden="true" />;
    case 'verified_user':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'policy':
      return <FileText className={className} aria-hidden="true" />;
    default:
      return <FileCheck2 className={className} aria-hidden="true" />;
  }
}

export function StatusBadge({ status }: { status: CertStatus }) {
  if (status === 'อนุมัติแล้ว') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[12px] leading-4 font-semibold whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'ตีกลับแก้ไข') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[12px] leading-4 font-semibold whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'รอพิจารณาหลักสูตร') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[12px] leading-4 font-semibold whitespace-nowrap shrink-0">
        <Forward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[12px] leading-4 font-semibold whitespace-nowrap shrink-0">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
