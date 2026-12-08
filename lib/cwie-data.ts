export type RoleId = 'student' | 'officer' | 'reviewer' | 'executive' | 'admin';

export type CertStatus =
  | 'รอตรวจ'
  | 'อนุมัติแล้ว'
  | 'รอพิจารณาหลักสูตร'
  | 'ตีกลับแก้ไข';

export interface RoleTab {
  id: string;
  label: string;
  icon: string;
}

export interface RoleDefinition {
  id: RoleId;
  label: string;
  shortLabel: string;
  ssoUser: string;
  icon: string;
  initials: string;
  userName: string;
  roleBadge: string;
  headerRoleSubtitle: string;
  title: string;
  subtitle: string;
  tabs: RoleTab[];
}

export interface Submission {
  id: string;
  studentId: string;
  studentName: string;
  major: string;
  course: string;
  issuer: string;
  category: string;
  type: 'สหกิจศึกษา' | 'เทียบโอน CAT';
  hours: number;
  date: string;
  qrStatus: 'QR Valid' | 'QR Expired' | 'ไม่มี QR';
  flag: string | null;
  status: CertStatus;
  verifyUrl: string;
  reason: string;
  fileName?: string;
}

export interface CriteriaConfig {
  prepMinHours: number;
  prepOnlineCap: number;
  academicMinHours: number;
  academicOnlineCapLabel: string;
}

export interface MappingCourse {
  id: string;
  courseTitle: string;
  issuer: string;
  category: string;
  hours: number;
}

export interface AppealRequest {
  id: string;
  studentId: string;
  studentName: string;
  major: string;
  certId?: string;
  description: string;
  note: string;
  status: 'รอพิจารณา' | 'อนุมัติแล้ว' | 'ไม่อนุมัติ';
}

export interface StudentProgressRecord {
  studentId: string;
  studentName: string;
  major: string;
  prepHours: number;
  prepRequired: number;
  academicHours: number;
  academicRequired: number;
}

export interface RbacUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  scope: string;
  active: boolean;
}

export interface TrustedIssuer {
  id: string;
  name: string;
  verifyPattern: string;
  ocrTemplate: string;
  whitelisted: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

export interface BranchStat {
  code: string;
  name: string;
  passed: number;
  total: number;
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'student',
    label: 'นิสิต (Student)',
    shortLabel: 'นิสิต',
    ssoUser: '67160072',
    icon: 'school',
    initials: 'ปป',
    userName: 'นาย ปภังกร ปิจจวงค์',
    roleBadge: 'นิสิต • รหัส 67160072',
    headerRoleSubtitle: 'นิสิต (Student)',
    title: 'นิสิต — ยื่นเกียรติบัตรและติดตามชั่วโมงสะสม',
    subtitle: 'รหัสนิสิต 67160072 • สาขาวิชาวิทยาการคอมพิวเตอร์ (เพดานวิชาการออนไลน์ ≤ 6 ชม.)',
    tabs: [
      { id: 'overview', label: 'ภาพรวมชั่วโมงสะสม', icon: 'dashboard' },
      { id: 'submit', label: 'อัปโหลดเกียรติบัตร & OCR', icon: 'upload_file' },
      { id: 'history', label: 'ติดตามสถานะ & แก้ไข', icon: 'history' },
    ],
  },
  {
    id: 'officer',
    label: 'เจ้าหน้าที่ตรวจเอกสาร (Officer)',
    shortLabel: 'เจ้าหน้าที่สหกิจ',
    ssoUser: 'pimchanok@buu.ac.th',
    icon: 'fact_check',
    initials: 'พน',
    userName: 'น.ส. พิมพ์ชนก (พี่นัท)',
    roleBadge: 'เจ้าหน้าที่สหกิจศึกษาและตรวจเอกสาร',
    headerRoleSubtitle: 'เจ้าหน้าที่สหกิจศึกษา',
    title: 'เจ้าหน้าที่สหกิจศึกษา — ตรวจความแท้เกียรติบัตรและจัดการเกณฑ์',
    subtitle: 'ตรวจสอบผล Pre-check (QR/OCR), ตัดสินผล, ตั้งค่าเกณฑ์ชั่วโมง และส่งออก REG/CAT',
    tabs: [
      { id: 'queue', label: 'คิวตรวจเกียรติบัตร & OCR', icon: 'inbox' },
      { id: 'criteria', label: 'เกณฑ์ชั่วโมง & ตาราง Mapping', icon: 'tune' },
      { id: 'export', label: 'นำเข้า REG / ส่งออกผล', icon: 'download' },
    ],
  },
  {
    id: 'reviewer',
    label: 'อาจารย์ผู้ประสานงาน / กรรมการ (Reviewer)',
    shortLabel: 'อาจารย์/กรรมการ',
    ssoUser: 'kittipong@buu.ac.th',
    icon: 'grading',
    initials: 'กพ',
    userName: 'ผศ.ดร. กิตติพงษ์',
    roleBadge: 'อาจารย์ผู้ประสานงานหลักสูตร CS',
    headerRoleSubtitle: 'อาจารย์ผู้ประสานงานหลักสูตร CS',
    title: 'อาจารย์ผู้ประสานงานหลักสูตร / คณะกรรมการเทียบโอน',
    subtitle: 'พิจารณาคอร์สนอกตารางมาตรฐาน, เทียบโอนหน่วยกิต CAT และติดตามกลุ่มเสี่ยง',
    tabs: [
      { id: 'mapping', label: 'คอร์สนอกมาตรฐาน & CAT', icon: 'rule' },
      { id: 'appeals', label: 'คำร้องขอทบทวนหลังปิดรอบ', icon: 'gavel' },
      { id: 'progress', label: 'ติดตามนิสิต & กลุ่มเสี่ยง', icon: 'monitoring' },
    ],
  },
  {
    id: 'executive',
    label: 'ผู้บริหาร / คณบดี (Executive)',
    shortLabel: 'ผู้บริหาร/คณบดี',
    ssoUser: 'surachai@buu.ac.th',
    icon: 'analytics',
    initials: 'สร',
    userName: 'รศ.ดร. สุรชัย',
    roleBadge: 'คณบดีคณะวิทยาการสารสนเทศ',
    headerRoleSubtitle: 'คณบดีคณะวิทยาการสารสนเทศ',
    title: 'ผู้บริหารหลักสูตร / คณะ — แดชบอร์ดภาพรวมและลงนามรับรองผล',
    subtitle: 'ติดตามสัดส่วนนิสิตครบเกณฑ์แยกตามสาขา และอนุมัติรับรองผลขั้นสุดท้าย',
    tabs: [
      { id: 'dashboard', label: 'แดชบอร์ดสถิติภาพรวม', icon: 'bar_chart' },
      { id: 'signoff', label: 'อนุมัติรับรองผลขั้นสุดท้าย', icon: 'verified' },
    ],
  },
  {
    id: 'admin',
    label: 'ผู้ดูแลระบบส่วนกลาง (Admin)',
    shortLabel: 'ผู้ดูแลระบบ',
    ssoUser: 'thanakorn.admin@buu.ac.th',
    icon: 'admin_panel_settings',
    initials: 'ธก',
    userName: 'นาย ธนากร',
    roleBadge: 'ผู้ดูแลระบบส่วนกลาง (System Admin)',
    headerRoleSubtitle: 'ผู้ดูแลระบบส่วนกลาง',
    title: 'ผู้ดูแลระบบส่วนกลาง — RBAC, Trusted Issuers และ Audit Log',
    subtitle: 'จัดการสิทธิ์ผู้ใช้หลายบทบาท, รายชื่อผู้ให้บริการที่รับรอง และประวัติการเข้าถึงข้อมูล',
    tabs: [
      { id: 'rbac', label: 'ข้อมูลพื้นฐาน & RBAC', icon: 'manage_accounts' },
      { id: 'issuers', label: 'Trusted Issuer & OCR Rules', icon: 'verified_user' },
      { id: 'audit', label: 'Audit Log & PDPA', icon: 'policy' },
    ],
  },
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'CERT-2569-0142',
    studentId: '67160072',
    studentName: 'นาย ปภังกร ปิจจวงค์',
    major: 'CS',
    course: 'การสื่อสารและทำงานร่วมกันในองค์กรดิจิทัล',
    issuer: 'BUU MOOC',
    category: 'เตรียมความพร้อม (ออนไลน์)',
    type: 'สหกิจศึกษา',
    hours: 6,
    date: '5 ธ.ค. 2569',
    qrStatus: 'QR Valid',
    flag: null,
    status: 'รอตรวจ',
    verifyUrl: 'https://mooc.buu.ac.th/verify/BUU-69-88412',
    reason: '',
  },
  {
    id: 'CERT-2569-0138',
    studentId: '67160072',
    studentName: 'นาย ปภังกร ปิจจวงค์',
    major: 'CS',
    course: 'Python for Data Science & AI Essentials',
    issuer: 'Thai MOOC',
    category: 'วิชาการ (ออนไลน์)',
    type: 'สหกิจศึกษา',
    hours: 6,
    date: '1 ธ.ค. 2569',
    qrStatus: 'QR Valid',
    flag: null,
    status: 'อนุมัติแล้ว',
    verifyUrl: 'https://thaimooc.org/verify/TM-99210',
    reason: '',
  },
  {
    id: 'CERT-2569-0129',
    studentId: '67160072',
    studentName: 'นาย ปภังกร ปิจจวงค์',
    major: 'CS',
    course: 'Cloud Architecture Fundamentals',
    issuer: 'Coursera',
    category: 'เทียบโอนรายวิชา (CAT)',
    type: 'เทียบโอน CAT',
    hours: 15,
    date: '26 พ.ย. 2569',
    qrStatus: 'QR Valid',
    flag: 'นอกตารางมาตรฐาน',
    status: 'รอพิจารณาหลักสูตร',
    verifyUrl: 'https://coursera.org/verify/CR-44109',
    reason: 'ส่งต่ออาจารย์ผู้ประสานงานตรวจ Syllabus',
  },
  {
    id: 'CERT-2569-0115',
    studentId: '67160072',
    studentName: 'นาย ปภังกร ปิจจวงค์',
    major: 'CS',
    course: 'Basic UX/UI Design Thinking',
    issuer: 'Thai MOOC',
    category: 'เตรียมความพร้อม (ออนไลน์)',
    type: 'สหกิจศึกษา',
    hours: 6,
    date: '18 พ.ย. 2569',
    qrStatus: 'ไม่มี QR',
    flag: 'Flag: ไม่พบ QR Code',
    status: 'ตีกลับแก้ไข',
    verifyUrl: '',
    reason: 'เอกสารไม่มี QR Code กรุณาแนบภาพหน้าจอระบบหรือ Verify URL เพิ่มเติม',
  },
  {
    id: 'CERT-2569-0145',
    studentId: '67160108',
    studentName: 'น.ส. กัญญารัตน์ ศรีสุข',
    major: 'ITDI',
    course: 'Cybersecurity Awareness for Enterprise',
    issuer: 'BUU MOOC',
    category: 'วิชาการ (ออนไลน์)',
    type: 'สหกิจศึกษา',
    hours: 6,
    date: '7 ธ.ค. 2569',
    qrStatus: 'QR Expired',
    flag: 'Flag: ชื่อผู้เรียนไม่ตรง (Kanyarat S.)',
    status: 'รอตรวจ',
    verifyUrl: 'https://mooc.buu.ac.th/verify/BUU-69-77102',
    reason: '',
  },
];

export const INITIAL_CRITERIA: CriteriaConfig = {
  prepMinHours: 30,
  prepOnlineCap: 15,
  academicMinHours: 12,
  academicOnlineCapLabel: '6 ชม. | 9 ชม.',
};

export const INITIAL_MAPPINGS: MappingCourse[] = [
  {
    id: 'MAP-001',
    courseTitle: 'การสื่อสารในองค์กรดิจิทัล (BUU MOOC)',
    issuer: 'BUU MOOC',
    category: 'เตรียมความพร้อม',
    hours: 6,
  },
  {
    id: 'MAP-002',
    courseTitle: 'Python for Data Science (Thai MOOC)',
    issuer: 'Thai MOOC',
    category: 'วิชาการ',
    hours: 6,
  },
  {
    id: 'MAP-003',
    courseTitle: 'Prompt Engineering (BUU MOOC)',
    issuer: 'BUU MOOC',
    category: 'เตรียมความพร้อม',
    hours: 6,
  },
];

export const INITIAL_APPEALS: AppealRequest[] = [
  {
    id: 'APPEAL-2569-004',
    studentId: '67160214',
    studentName: 'นาย ณัฐวุฒิ ใจดี',
    major: 'SE',
    description: 'ขอทบทวนชั่วโมงกิจกรรมออนไซต์ตกหล่น (แนบใบลงเวลาจากอาจารย์ที่ปรึกษา +3 ชม.)',
    note: 'ทุกการปลดล็อก/แก้ไขจะถูกบันทึกประวัติก่อน-หลังลงใน Audit Log',
    status: 'รอพิจารณา',
  },
];

export const INITIAL_STUDENT_PROGRESS: StudentProgressRecord[] = [
  {
    studentId: '67160072',
    studentName: 'นาย ปภังกร ปิจจวงค์',
    major: 'CS',
    prepHours: 24,
    prepRequired: 30,
    academicHours: 9,
    academicRequired: 12,
  },
  {
    studentId: '67160095',
    studentName: 'น.ส. ธนพร วัฒนากูล',
    major: 'CS',
    prepHours: 32,
    prepRequired: 30,
    academicHours: 14,
    academicRequired: 12,
  },
  {
    studentId: '67160108',
    studentName: 'น.ส. กัญญารัตน์ ศรีสุข',
    major: 'ITDI',
    prepHours: 27,
    prepRequired: 30,
    academicHours: 6,
    academicRequired: 12,
  },
  {
    studentId: '67160214',
    studentName: 'นาย ณัฐวุฒิ ใจดี',
    major: 'SE',
    prepHours: 30,
    prepRequired: 30,
    academicHours: 12,
    academicRequired: 12,
  },
];

export const INITIAL_RBAC_USERS: RbacUser[] = [
  {
    id: 'U-001',
    name: 'รศ.ดร. สุรชัย',
    email: 'surachai@buu.ac.th',
    roles: ['ผู้บริหาร / คณบดี', 'อาจารย์ผู้ประสานงาน'],
    scope: 'ทุกสาขา (คณะวิทยาการสารสนเทศ)',
    active: true,
  },
  {
    id: 'U-002',
    name: 'น.ส. พิมพ์ชนก',
    email: 'pimchanok@buu.ac.th',
    roles: ['เจ้าหน้าที่สหกิจศึกษา'],
    scope: 'CS, ITDI, SE, AAI',
    active: true,
  },
  {
    id: 'U-003',
    name: 'ผศ.ดร. กิตติพงษ์',
    email: 'kittipong@buu.ac.th',
    roles: ['อาจารย์ผู้ประสานงาน'],
    scope: 'CS (วิทยาการคอมพิวเตอร์)',
    active: true,
  },
];

export const INITIAL_ISSUERS: TrustedIssuer[] = [
  {
    id: 'ISS-001',
    name: 'BUU MOOC',
    verifyPattern: 'https://mooc.buu.ac.th/verify/*',
    ocrTemplate: 'Template BUU-v3',
    whitelisted: true,
  },
  {
    id: 'ISS-002',
    name: 'Thai MOOC',
    verifyPattern: 'https://thaimooc.org/verify/*',
    ocrTemplate: 'Template ThaiMOOC-v2',
    whitelisted: true,
  },
  {
    id: 'ISS-003',
    name: 'Coursera',
    verifyPattern: 'https://coursera.org/verify/*',
    ocrTemplate: 'Template Global-EN',
    whitelisted: true,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'LOG-001',
    timestamp: '8 ธ.ค. 2569 09:32',
    actor: 'น.ส. พิมพ์ชนก (Officer)',
    action: 'VERIFY_APPROVE',
    detail: 'อนุมัติ CERT-2569-0138 (+6 ชม. วิชาการ)',
  },
  {
    id: 'LOG-002',
    timestamp: '8 ธ.ค. 2569 09:15',
    actor: 'นาย ปภังกร ปิจจวงค์ (Student)',
    action: 'PDPA_CONSENT',
    detail: 'รับทราบ Privacy Notice v2.1 ผ่าน BUU SSO',
  },
  {
    id: 'LOG-003',
    timestamp: '7 ธ.ค. 2569 16:40',
    actor: 'ผศ.ดร. กิตติพงษ์ (Reviewer)',
    action: 'UNLOCK_APPEAL',
    detail: 'แก้ไขชั่วโมงออนไซต์ 67160214 (+3 ชม.)',
  },
];

export const BRANCH_STATS: BranchStat[] = [
  { code: 'CS', name: 'วิทยาการคอมพิวเตอร์ (CS)', passed: 115, total: 140 },
  { code: 'ITDI', name: 'เทคโนโลยีสารสนเทศเพื่ออุตสาหกรรมดิจิทัล (ITDI)', passed: 89, total: 120 },
  { code: 'SE', name: 'วิศวกรรมซอฟต์แวร์ (SE)', passed: 85, total: 100 },
  { code: 'AAI', name: 'ปัญญาประดิษฐ์ประยุกต์ (AAI)', passed: 40, total: 60 },
];

export function formatThaiTimestampNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `8 ธ.ค. 2569 ${hh}:${mm}`;
}
