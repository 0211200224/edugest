export type Role = 'admin' | 'director' | 'secretary' | 'teacher' | 'hr'
export type PaymentStatus = 'paid' | 'pending' | 'overdue'
export type EnrollmentStatus = 'active' | 'transferred' | 'cancelled'
export type FinalStatus = 'approved' | 'failed' | 'exam'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  avatarInitials: string
}

export type School = {
  id: string
  name: string
  address: string
  phone: string
  email: string
  activeYear: string
}

export type Room = {
  id: string
  name: string
  capacity: number
}

export type Class = {
  id: string
  name: string
  level: number
  shift: 'morning' | 'afternoon' | 'evening'
  capacity: number
  enrolled: number
  roomId: string
  teacherName: string
}

export type Subject = {
  id: string
  name: string
  weeklyHours: number
  classIds: string[]
}

export type Guardian = {
  id: string
  name: string
  phone: string
  email: string
  relationship: string
}

export type Student = {
  id: string
  name: string
  birthDate: string
  docNumber: string
  classId: string
  className: string
  guardianId: string
  guardianName: string
  status: EnrollmentStatus
  enrolledAt: string
  photoInitials: string
  avatarColor: string
}

export type Employee = {
  id: string
  name: string
  role: string
  salaryLevelId: string
  salaryLevelName: string
  salaryAmount: number
  hiredAt: string
  isActive: boolean
  avatarInitials: string
  avatarColor: string
}

export type SalaryLevel = {
  id: string
  name: string
  amount: number
}

export type Enrollment = {
  id: string
  studentId: string
  studentName: string
  classId: string
  className: string
  academicYear: string
  status: EnrollmentStatus
  enrolledAt: string
}

export type Grade = {
  id: string
  enrollmentId: string
  studentId: string
  studentName: string
  subjectId: string
  subjectName: string
  period: 1 | 2 | 3
  written: number | null
  oral: number | null
  practical: number | null
  average: number | null
  finalStatus: FinalStatus | null
}

export type AttendanceSummary = {
  studentId: string
  studentName: string
  totalClasses: number
  attended: number
  percentage: number
  atRisk: boolean
}

export type Payment = {
  id: string
  studentId: string
  studentName: string
  className: string
  month: string
  dueDate: string
  paidAt: string | null
  amount: number
  method: 'cash' | 'transfer' | 'check' | null
  status: PaymentStatus
}

export type Expense = {
  id: string
  category: string
  description: string
  amount: number
  date: string
}

export type Payroll = {
  id: string
  employeeId: string
  employeeName: string
  month: string
  amount: number
  processedAt: string | null
  processed: boolean
}

export type DashboardMetrics = {
  totalStudents: number
  totalClasses: number
  monthlyRevenue: number
  revenueTarget: number
  overdueCount: number
  overdueAmount: number
}

export type ActivityItem = {
  id: string
  type: 'enrollment' | 'payment' | 'alert' | 'document' | 'grade'
  description: string
  timestamp: string
}