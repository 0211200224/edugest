import type {
  User, School, Class, Room, Subject,
  Student, Employee, SalaryLevel,
  Payment, Expense,
  AttendanceSummary,
  DashboardMetrics, ActivityItem,
} from '@/types'

export const currentUser: User = {
  id: 'u1',
  name: 'Administrador',
  email: 'admin@cada.edu.mz',
  role: 'admin',
  avatarInitials: 'AD',
}

export const school: School = {
  id: 's1',
  name: 'CADA',
  address: 'Mocambique',
  phone: '+258 21 000 000',
  email: 'geral@cada.edu.mz',
  activeYear: '2025/2026',
}

export const rooms: Room[] = [
  { id: 'r1', name: 'Sala 01', capacity: 40 },
  { id: 'r2', name: 'Sala 02', capacity: 40 },
  { id: 'r3', name: 'Sala 03', capacity: 35 },
  { id: 'r4', name: 'Sala 04', capacity: 40 },
  { id: 'r5', name: 'Laboratorio', capacity: 30 },
]

export const classes: Class[] = [
  { id: 'c1', name: '8a Classe A',  level: 8,  shift: 'morning',   capacity: 40, enrolled: 38, roomId: 'r1', teacherName: 'Prof. Antonio Silva' },
  { id: 'c2', name: '9a Classe A',  level: 9,  shift: 'morning',   capacity: 40, enrolled: 40, roomId: 'r2', teacherName: 'Prof. Maria Costa' },
  { id: 'c3', name: '10a Classe A', level: 10, shift: 'morning',   capacity: 40, enrolled: 38, roomId: 'r3', teacherName: 'Prof. Joao Ferreira' },
  { id: 'c4', name: '10a Classe B', level: 10, shift: 'afternoon', capacity: 40, enrolled: 35, roomId: 'r1', teacherName: 'Prof. Ana Lopes' },
  { id: 'c5', name: '11a Classe A', level: 11, shift: 'morning',   capacity: 40, enrolled: 32, roomId: 'r4', teacherName: 'Prof. Carlos Neto' },
  { id: 'c6', name: '11a Classe B', level: 11, shift: 'afternoon', capacity: 40, enrolled: 29, roomId: 'r2', teacherName: 'Prof. Sofia Mendes' },
  { id: 'c7', name: '12a Classe A', level: 12, shift: 'morning',   capacity: 40, enrolled: 25, roomId: 'r5', teacherName: 'Prof. Rui Baptista' },
]

export const subjects: Subject[] = [
  { id: 'sub01', name: 'Portugues',               weeklyHours: 5, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub02', name: 'Matematica',               weeklyHours: 5, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub03', name: 'Ingles',                   weeklyHours: 3, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub04', name: 'Fisica',                   weeklyHours: 3, classIds: ['c3','c4','c5','c6','c7'] },
  { id: 'sub05', name: 'Quimica',                  weeklyHours: 3, classIds: ['c3','c4','c5','c6','c7'] },
  { id: 'sub06', name: 'Biologia',                 weeklyHours: 3, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub07', name: 'Historia',                 weeklyHours: 3, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub08', name: 'Geografia',                weeklyHours: 3, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub09', name: 'Educacao Visual',          weeklyHours: 2, classIds: ['c1','c2'] },
  { id: 'sub10', name: 'Introducao a Gestao',      weeklyHours: 3, classIds: ['c3','c4','c5','c6','c7'] },
  { id: 'sub11', name: 'Filosofia',                weeklyHours: 2, classIds: ['c5','c6','c7'] },
  { id: 'sub12', name: 'Educacao Fisica',          weeklyHours: 2, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
  { id: 'sub13', name: 'Educacao Moral e Civica',  weeklyHours: 2, classIds: ['c1','c2','c3','c4'] },
  { id: 'sub14', name: 'Oferta de Escola',         weeklyHours: 2, classIds: ['c1','c2','c3','c4','c5','c6','c7'] },
]

export const students: Student[] = [
  { id: 'st1',  name: 'Ana Joaquim',      birthDate: '2008-03-14', docNumber: '004521876B', classId: 'c3', className: '10a Classe A', guardianId: 'g1',  guardianName: 'Maria Joaquim',   status: 'active',      enrolledAt: '2026-01-10', photoInitials: 'AJ', avatarColor: '#16a34a' },
  { id: 'st2',  name: 'Bruno Mateus',     birthDate: '2007-07-22', docNumber: '005621344B', classId: 'c5', className: '11a Classe A', guardianId: 'g2',  guardianName: 'Jose Mateus',     status: 'active',      enrolledAt: '2026-01-08', photoInitials: 'BM', avatarColor: '#ef4444' },
  { id: 'st3',  name: 'Carla Neto',       birthDate: '2008-11-05', docNumber: '006721533B', classId: 'c3', className: '10a Classe A', guardianId: 'g3',  guardianName: 'Paulo Neto',      status: 'active',      enrolledAt: '2026-01-09', photoInitials: 'CN', avatarColor: '#8b5cf6' },
  { id: 'st4',  name: 'Dario Santos',     birthDate: '2007-02-18', docNumber: '003821977B', classId: 'c4', className: '10a Classe B', guardianId: 'g4',  guardianName: 'Luisa Santos',    status: 'active',      enrolledAt: '2026-01-11', photoInitials: 'DS', avatarColor: '#f97316' },
  { id: 'st5',  name: 'Elisabete Faria',  birthDate: '2009-05-30', docNumber: '007921654B', classId: 'c1', className: '8a Classe A',  guardianId: 'g5',  guardianName: 'Manuel Faria',    status: 'active',      enrolledAt: '2026-01-12', photoInitials: 'EF', avatarColor: '#06b6d4' },
  { id: 'st6',  name: 'Fernando Lopes',   birthDate: '2007-09-14', docNumber: '004421788B', classId: 'c6', className: '11a Classe B', guardianId: 'g6',  guardianName: 'Teresa Lopes',    status: 'active',      enrolledAt: '2026-01-07', photoInitials: 'FL', avatarColor: '#ec4899' },
  { id: 'st7',  name: 'Graca Mendes',     birthDate: '2006-12-03', docNumber: '002521899B', classId: 'c7', className: '12a Classe A', guardianId: 'g7',  guardianName: 'Antonio Mendes',  status: 'active',      enrolledAt: '2026-01-06', photoInitials: 'GM', avatarColor: '#14b8a6' },
  { id: 'st8',  name: 'Hugo Baptista',    birthDate: '2008-04-19', docNumber: '005821643B', classId: 'c2', className: '9a Classe A',  guardianId: 'g8',  guardianName: 'Rosa Baptista',   status: 'active',      enrolledAt: '2026-01-13', photoInitials: 'HB', avatarColor: '#f59e0b' },
  { id: 'st9',  name: 'Ines Cardoso',     birthDate: '2007-06-25', docNumber: '003921756B', classId: 'c5', className: '11a Classe A', guardianId: 'g9',  guardianName: 'Carlos Cardoso',  status: 'active',      enrolledAt: '2026-01-08', photoInitials: 'IC', avatarColor: '#6366f1' },
  { id: 'st10', name: 'Joao Vieira',      birthDate: '2008-08-11', docNumber: '006121832B', classId: 'c3', className: '10a Classe A', guardianId: 'g10', guardianName: 'Filomena Vieira', status: 'active',      enrolledAt: '2026-01-10', photoInitials: 'JV', avatarColor: '#84cc16' },
  { id: 'st11', name: 'Katia Domingos',   birthDate: '2009-01-28', docNumber: '008121765B', classId: 'c1', className: '8a Classe A',  guardianId: 'g11', guardianName: 'Pedro Domingos',  status: 'active',      enrolledAt: '2026-01-14', photoInitials: 'KD', avatarColor: '#a855f7' },
  { id: 'st12', name: 'Luis Ferreira',    birthDate: '2006-10-07', docNumber: '001821943B', classId: 'c7', className: '12a Classe A', guardianId: 'g12', guardianName: 'Helena Ferreira', status: 'active',      enrolledAt: '2026-01-06', photoInitials: 'LF', avatarColor: '#0ea5e9' },
  { id: 'st13', name: 'Maria Fonseca',    birthDate: '2007-03-16', docNumber: '004121876B', classId: 'c4', className: '10a Classe B', guardianId: 'g13', guardianName: 'Augusto Fonseca', status: 'active',      enrolledAt: '2026-01-11', photoInitials: 'MF', avatarColor: '#ef4444' },
  { id: 'st14', name: 'Nelson Teixeira',  birthDate: '2008-07-04', docNumber: '006521654B', classId: 'c2', className: '9a Classe A',  guardianId: 'g14', guardianName: 'Isabel Teixeira', status: 'active',      enrolledAt: '2026-01-13', photoInitials: 'NT', avatarColor: '#22c55e' },
  { id: 'st15', name: 'Olga Pires',       birthDate: '2007-11-22', docNumber: '005121788B', classId: 'c6', className: '11a Classe B', guardianId: 'g15', guardianName: 'Vitor Pires',     status: 'transferred', enrolledAt: '2026-01-07', photoInitials: 'OP', avatarColor: '#64748b' },
]

const FEE = 450

export const payments: Payment[] = [
  { id: 'p1',  studentId: 'st1',  studentName: 'Ana Joaquim',   className: '10a A', month: 'Janeiro 2026',   dueDate: '2026-01-10', paidAt: '2026-01-09', amount: FEE, method: 'cash',     status: 'paid'    },
  { id: 'p2',  studentId: 'st1',  studentName: 'Ana Joaquim',   className: '10a A', month: 'Fevereiro 2026', dueDate: '2026-02-10', paidAt: '2026-02-08', amount: FEE, method: 'transfer', status: 'paid'    },
  { id: 'p3',  studentId: 'st1',  studentName: 'Ana Joaquim',   className: '10a A', month: 'Marco 2026',     dueDate: '2026-03-10', paidAt: '2026-03-05', amount: FEE, method: 'cash',     status: 'paid'    },
  { id: 'p4',  studentId: 'st2',  studentName: 'Bruno Mateus',  className: '11a A', month: 'Janeiro 2026',   dueDate: '2026-01-10', paidAt: '2026-01-12', amount: FEE, method: 'cash',     status: 'paid'    },
  { id: 'p5',  studentId: 'st2',  studentName: 'Bruno Mateus',  className: '11a A', month: 'Fevereiro 2026', dueDate: '2026-02-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
  { id: 'p6',  studentId: 'st2',  studentName: 'Bruno Mateus',  className: '11a A', month: 'Marco 2026',     dueDate: '2026-03-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
  { id: 'p7',  studentId: 'st3',  studentName: 'Carla Neto',    className: '10a A', month: 'Janeiro 2026',   dueDate: '2026-01-10', paidAt: '2026-01-10', amount: FEE, method: 'transfer', status: 'paid'    },
  { id: 'p8',  studentId: 'st3',  studentName: 'Carla Neto',    className: '10a A', month: 'Fevereiro 2026', dueDate: '2026-02-10', paidAt: '2026-02-11', amount: FEE, method: 'transfer', status: 'paid'    },
  { id: 'p9',  studentId: 'st3',  studentName: 'Carla Neto',    className: '10a A', month: 'Marco 2026',     dueDate: '2026-03-10', paidAt: null,         amount: FEE, method: null,       status: 'pending' },
  { id: 'p10', studentId: 'st4',  studentName: 'Dario Santos',  className: '10a B', month: 'Janeiro 2026',   dueDate: '2026-01-10', paidAt: '2026-01-14', amount: FEE, method: 'cash',     status: 'paid'    },
  { id: 'p11', studentId: 'st4',  studentName: 'Dario Santos',  className: '10a B', month: 'Fevereiro 2026', dueDate: '2026-02-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
  { id: 'p12', studentId: 'st4',  studentName: 'Dario Santos',  className: '10a B', month: 'Marco 2026',     dueDate: '2026-03-10', paidAt: null,         amount: FEE, method: null,       status: 'pending' },
  { id: 'p13', studentId: 'st13', studentName: 'Maria Fonseca', className: '10a B', month: 'Janeiro 2026',   dueDate: '2026-01-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
  { id: 'p14', studentId: 'st13', studentName: 'Maria Fonseca', className: '10a B', month: 'Fevereiro 2026', dueDate: '2026-02-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
  { id: 'p15', studentId: 'st13', studentName: 'Maria Fonseca', className: '10a B', month: 'Marco 2026',     dueDate: '2026-03-10', paidAt: null,         amount: FEE, method: null,       status: 'overdue' },
]

export const expenses: Expense[] = [
  { id: 'e1', category: 'Material escolar',  description: 'Compra de resmas e material de escritorio', amount: 4500,  date: '2026-03-02' },
  { id: 'e2', category: 'Manutencao',        description: 'Reparacao do sistema de ar condicionado',   amount: 12000, date: '2026-03-05' },
  { id: 'e3', category: 'Servicos externos', description: 'Servico de limpeza mensal',                 amount: 8000,  date: '2026-03-01' },
  { id: 'e4', category: 'Agua e energia',    description: 'Factura de electricidade — Marco',          amount: 6500,  date: '2026-03-10' },
]

export const salaryLevels: SalaryLevel[] = [
  { id: 'sl1', name: 'Auxiliar',              amount: 8500  },
  { id: 'sl2', name: 'Administrativo',        amount: 12000 },
  { id: 'sl3', name: 'Professor',             amount: 18000 },
  { id: 'sl4', name: 'Professor Senior',      amount: 22000 },
  { id: 'sl5', name: 'Coordenador',           amount: 28000 },
  { id: 'sl6', name: 'Director Pedagogico',   amount: 35000 },
]

export const employees: Employee[] = [
  { id: 'em1', name: 'Antonio Silva',  role: 'Professor',           salaryLevelId: 'sl3', salaryLevelName: 'Professor',           salaryAmount: 18000, hiredAt: '2020-02-01', isActive: true,  avatarInitials: 'AS', avatarColor: '#16a34a' },
  { id: 'em2', name: 'Maria Costa',    role: 'Professor',           salaryLevelId: 'sl3', salaryLevelName: 'Professor',           salaryAmount: 18000, hiredAt: '2019-08-15', isActive: true,  avatarInitials: 'MC', avatarColor: '#8b5cf6' },
  { id: 'em3', name: 'Joao Ferreira',  role: 'Professor Senior',    salaryLevelId: 'sl4', salaryLevelName: 'Professor Senior',    salaryAmount: 22000, hiredAt: '2015-03-01', isActive: true,  avatarInitials: 'JF', avatarColor: '#0ea5e9' },
  { id: 'em4', name: 'Ana Lopes',      role: 'Professor',           salaryLevelId: 'sl3', salaryLevelName: 'Professor',           salaryAmount: 18000, hiredAt: '2021-09-01', isActive: true,  avatarInitials: 'AL', avatarColor: '#f97316' },
  { id: 'em5', name: 'Carlos Neto',    role: 'Coordenador',         salaryLevelId: 'sl5', salaryLevelName: 'Coordenador',         salaryAmount: 28000, hiredAt: '2012-01-15', isActive: true,  avatarInitials: 'CN', avatarColor: '#ef4444' },
  { id: 'em6', name: 'Sofia Mendes',   role: 'Professor',           salaryLevelId: 'sl3', salaryLevelName: 'Professor',           salaryAmount: 18000, hiredAt: '2022-02-01', isActive: true,  avatarInitials: 'SM', avatarColor: '#ec4899' },
  { id: 'em7', name: 'Rui Baptista',   role: 'Director Pedagogico', salaryLevelId: 'sl6', salaryLevelName: 'Director Pedagogico', salaryAmount: 35000, hiredAt: '2010-09-01', isActive: true,  avatarInitials: 'RB', avatarColor: '#14532d' },
  { id: 'em8', name: 'Fatima Sousa',   role: 'Administrativo',      salaryLevelId: 'sl2', salaryLevelName: 'Administrativo',      salaryAmount: 12000, hiredAt: '2018-06-01', isActive: true,  avatarInitials: 'FS', avatarColor: '#06b6d4' },
  { id: 'em9', name: 'Pedro Alves',    role: 'Auxiliar',            salaryLevelId: 'sl1', salaryLevelName: 'Auxiliar',            salaryAmount: 8500,  hiredAt: '2023-01-10', isActive: true,  avatarInitials: 'PA', avatarColor: '#84cc16' },
  { id: 'em10',name: 'Helena Gomes',   role: 'Administrativo',      salaryLevelId: 'sl2', salaryLevelName: 'Administrativo',      salaryAmount: 12000, hiredAt: '2017-03-01', isActive: false, avatarInitials: 'HG', avatarColor: '#64748b' },
]

export const attendanceSummary: AttendanceSummary[] = [
  { studentId: 'st1', studentName: 'Ana Joaquim',    totalClasses: 60, attended: 58, percentage: 96.7, atRisk: false },
  { studentId: 'st2', studentName: 'Bruno Mateus',   totalClasses: 60, attended: 42, percentage: 70.0, atRisk: true  },
  { studentId: 'st3', studentName: 'Carla Neto',     totalClasses: 60, attended: 59, percentage: 98.3, atRisk: false },
  { studentId: 'st4', studentName: 'Dario Santos',   totalClasses: 60, attended: 51, percentage: 85.0, atRisk: false },
  { studentId: 'st5', studentName: 'Elisabete Faria',totalClasses: 60, attended: 55, percentage: 91.7, atRisk: false },
  { studentId: 'st6', studentName: 'Fernando Lopes', totalClasses: 60, attended: 38, percentage: 63.3, atRisk: true  },
]

export const dashboardMetrics: DashboardMetrics = {
  totalStudents: 237,
  totalClasses: 7,
  monthlyRevenue: 84750,
  revenueTarget: 117900,
  overdueCount: 23,
  overdueAmount: 10350,
}

export const recentActivity: ActivityItem[] = [
  { id: 'a1', type: 'enrollment', description: 'Ana Joaquim — matricula registada na 10a Classe A',  timestamp: '2026-03-22T09:14:00' },
  { id: 'a2', type: 'payment',    description: '450 MT recebido — Carla Neto, Marco 2026',            timestamp: '2026-03-22T08:52:00' },
  { id: 'a3', type: 'alert',      description: 'Bruno Mateus — 2o mes consecutivo em atraso',         timestamp: '2026-03-21T23:00:00' },
  { id: 'a4', type: 'document',   description: 'Declaracao de matricula emitida — Hugo Baptista',     timestamp: '2026-03-21T16:30:00' },
  { id: 'a5', type: 'grade',      description: 'Pautas do 1o trimestre lancadas — 10a Classe A',      timestamp: '2026-03-20T14:00:00' },
]

export const getStudentById       = (id: string) => students.find(s => s.id === id)
export const getPaymentsByStudent = (id: string) => payments.filter(p => p.studentId === id)
export const getOverduePayments   = ()           => payments.filter(p => p.status === 'overdue')
export const getPaymentsByStatus  = (s: Payment['status']) => payments.filter(p => p.status === s)
export const getClassById         = (id: string) => classes.find(c => c.id === id)
export const getSubjectsByClass   = (classId: string) => subjects.filter(s => s.classIds.includes(classId))