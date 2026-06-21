export type ID = string

export type ClientType = 'فرد' | 'شركة'

export interface Client {
  id: ID
  name: string
  type: ClientType
  nationalId: string
  phone: string
  email: string
  address: string
  notes: string
  createdAt: string
}

export type CaseStatus = 'جديدة' | 'قيد النظر' | 'مؤجلة' | 'محكوم بها' | 'مغلقة'
export type CasePriority = 'عادية' | 'مهمة' | 'عاجلة'

export interface LegalCase {
  id: ID
  caseNumber: string
  title: string
  type: string
  clientId: ID
  lawyerId: ID
  court: string
  opponent: string
  status: CaseStatus
  priority: CasePriority
  openDate: string
  description: string
  fees: number
}

export type HearingResult = 'منتظرة' | 'تم الحضور' | 'مؤجلة' | 'صدر حكم'

export interface Hearing {
  id: ID
  caseId: ID
  date: string
  time: string
  court: string
  room: string
  result: HearingResult
  notes: string
}

export type AppointmentType = 'اجتماع' | 'استشارة' | 'مكالمة' | 'أخرى'

export interface Appointment {
  id: ID
  title: string
  type: AppointmentType
  clientId: ID | ''
  date: string
  time: string
  location: string
  notes: string
}

export type TaskStatus = 'جديدة' | 'قيد التنفيذ' | 'منجزة'
export type TaskPriority = 'منخفضة' | 'متوسطة' | 'عالية'

export interface TaskItem {
  id: ID
  title: string
  caseId: ID | ''
  assigneeId: ID | ''
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  notes: string
}

export interface DocItem {
  id: ID
  name: string
  type: string
  caseId: ID | ''
  clientId: ID | ''
  date: string
  notes: string
}

export type InvoiceStatus = 'غير مدفوعة' | 'مدفوعة جزئياً' | 'مدفوعة' | 'متأخرة'

export interface Invoice {
  id: ID
  number: string
  clientId: ID
  caseId: ID | ''
  issueDate: string
  dueDate: string
  amount: number
  paid: number
  status: InvoiceStatus
  description: string
}

export interface Expense {
  id: ID
  title: string
  category: string
  amount: number
  date: string
  caseId: ID | ''
  notes: string
}

export type ContractStatus = 'ساري' | 'منتهي' | 'مسودة'

export interface Contract {
  id: ID
  title: string
  clientId: ID
  type: string
  value: number
  startDate: string
  endDate: string
  status: ContractStatus
  notes: string
}

export type EmployeeRole = 'محامٍ' | 'محامٍ متدرب' | 'مستشار قانوني' | 'سكرتارية' | 'محاسب' | 'إداري'

export interface Employee {
  id: ID
  name: string
  role: EmployeeRole
  phone: string
  email: string
  specialty: string
  salary: number
  hireDate: string
  active: boolean
}

export interface OfficeSettings {
  officeName: string
  ownerName: string
  phone: string
  email: string
  address: string
  currency: string
  theme: 'light' | 'dark'
}

export interface User {
  username: string
  password: string
  displayName: string
}

export interface Database {
  clients: Client[]
  cases: LegalCase[]
  hearings: Hearing[]
  appointments: Appointment[]
  tasks: TaskItem[]
  documents: DocItem[]
  invoices: Invoice[]
  expenses: Expense[]
  contracts: Contract[]
  employees: Employee[]
  settings: OfficeSettings
  users: User[]
}
