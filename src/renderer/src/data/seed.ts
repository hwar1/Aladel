import { Database } from '../types'

export function createSeed(): Database {
  return {
    settings: {
      officeName: 'مكتب العدل للمحاماة والاستشارات القانونية',
      ownerName: 'الأستاذ / عبدالله المحمود',
      phone: '0112345678',
      email: 'info@aladel-law.com',
      address: 'الرياض - حي العليا - طريق الملك فهد',
      currency: 'ر.س',
      theme: 'light'
    },
    users: [{ username: 'admin', password: 'admin', displayName: 'مدير النظام' }],
    employees: [
      {
        id: 'emp-1',
        name: 'الأستاذ / عبدالله المحمود',
        role: 'محامٍ',
        phone: '0501112233',
        email: 'abdullah@aladel-law.com',
        specialty: 'القانون التجاري',
        salary: 25000,
        hireDate: '2015-01-10',
        active: true
      },
      {
        id: 'emp-2',
        name: 'الأستاذة / سارة العتيبي',
        role: 'محامٍ',
        phone: '0502223344',
        email: 'sara@aladel-law.com',
        specialty: 'الأحوال الشخصية',
        salary: 18000,
        hireDate: '2018-03-01',
        active: true
      },
      {
        id: 'emp-3',
        name: 'الأستاذ / خالد الشمري',
        role: 'مستشار قانوني',
        phone: '0503334455',
        email: 'khaled@aladel-law.com',
        specialty: 'القانون الجزائي',
        salary: 20000,
        hireDate: '2019-09-15',
        active: true
      },
      {
        id: 'emp-4',
        name: 'الأستاذ / فيصل الدوسري',
        role: 'محامٍ متدرب',
        phone: '0504445566',
        email: 'faisal@aladel-law.com',
        specialty: 'القضايا العمالية',
        salary: 8000,
        hireDate: '2023-02-01',
        active: true
      },
      {
        id: 'emp-5',
        name: 'الأستاذة / نورة القحطاني',
        role: 'سكرتارية',
        phone: '0505556677',
        email: 'noura@aladel-law.com',
        specialty: 'إدارة المكتب',
        salary: 7000,
        hireDate: '2020-06-20',
        active: true
      },
      {
        id: 'emp-6',
        name: 'الأستاذ / ماجد الحربي',
        role: 'محاسب',
        phone: '0506667788',
        email: 'majed@aladel-law.com',
        specialty: 'المحاسبة المالية',
        salary: 12000,
        hireDate: '2021-11-05',
        active: true
      }
    ],
    clients: [
      {
        id: 'cl-1',
        name: 'شركة الإعمار للمقاولات',
        type: 'شركة',
        nationalId: '1010234567',
        phone: '0114567890',
        email: 'contact@emar.com',
        address: 'الرياض - حي الصحافة',
        notes: 'عميل دائم - قضايا تجارية متعددة',
        createdAt: '2022-01-15'
      },
      {
        id: 'cl-2',
        name: 'محمد عبدالعزيز السالم',
        type: 'فرد',
        nationalId: '1098765432',
        phone: '0551234567',
        email: 'm.salem@gmail.com',
        address: 'الرياض - حي النخيل',
        notes: '',
        createdAt: '2023-04-20'
      },
      {
        id: 'cl-3',
        name: 'مؤسسة النور التجارية',
        type: 'شركة',
        nationalId: '1010998877',
        phone: '0112223344',
        email: 'info@alnoor.com',
        address: 'جدة - حي الروضة',
        notes: 'عقود توريد',
        createdAt: '2023-08-11'
      },
      {
        id: 'cl-4',
        name: 'فاطمة سعد الغامدي',
        type: 'فرد',
        nationalId: '1076543210',
        phone: '0567778899',
        email: 'fatima.g@outlook.com',
        address: 'الدمام - حي الشاطئ',
        notes: 'قضية أحوال شخصية',
        createdAt: '2024-02-03'
      },
      {
        id: 'cl-5',
        name: 'شركة التقنية المتقدمة',
        type: 'شركة',
        nationalId: '1010445566',
        phone: '0118889900',
        email: 'legal@advtech.com',
        address: 'الرياض - حي الملقا',
        notes: 'استشارات قانونية شهرية',
        createdAt: '2024-05-19'
      }
    ],
    cases: [
      {
        id: 'cs-1',
        caseNumber: '4501234',
        title: 'مطالبة مالية - عقد مقاولة',
        type: 'تجاري',
        clientId: 'cl-1',
        lawyerId: 'emp-1',
        court: 'المحكمة التجارية بالرياض',
        opponent: 'شركة البناء الحديث',
        status: 'قيد النظر',
        priority: 'عاجلة',
        openDate: '2024-09-01',
        description: 'مطالبة بقيمة أعمال منفذة ولم يتم سدادها بقيمة 850,000 ريال',
        fees: 60000
      },
      {
        id: 'cs-2',
        caseNumber: '4502345',
        title: 'قضية عمالية - فصل تعسفي',
        type: 'عمالي',
        clientId: 'cl-2',
        lawyerId: 'emp-4',
        court: 'المحكمة العمالية بالرياض',
        opponent: 'شركة الخدمات اللوجستية',
        status: 'مؤجلة',
        priority: 'مهمة',
        openDate: '2024-10-12',
        description: 'مطالبة بمستحقات نهاية الخدمة والتعويض عن الفصل',
        fees: 15000
      },
      {
        id: 'cs-3',
        caseNumber: '4503456',
        title: 'نزاع توريد بضائع',
        type: 'تجاري',
        clientId: 'cl-3',
        lawyerId: 'emp-1',
        court: 'المحكمة التجارية بجدة',
        opponent: 'مصنع الشرق للبلاستيك',
        status: 'جديدة',
        priority: 'عادية',
        openDate: '2025-01-08',
        description: 'إخلال بشروط عقد التوريد وتأخر في التسليم',
        fees: 35000
      },
      {
        id: 'cs-4',
        caseNumber: '4504567',
        title: 'دعوى حضانة ونفقة',
        type: 'أحوال شخصية',
        clientId: 'cl-4',
        lawyerId: 'emp-2',
        court: 'محكمة الأحوال الشخصية بالدمام',
        opponent: 'الطرف الآخر',
        status: 'قيد النظر',
        priority: 'مهمة',
        openDate: '2024-12-01',
        description: 'طلب الحضانة وتحديد النفقة للأبناء',
        fees: 20000
      },
      {
        id: 'cs-5',
        caseNumber: '4505678',
        title: 'قضية جزائية - شيك بدون رصيد',
        type: 'جزائي',
        clientId: 'cl-1',
        lawyerId: 'emp-3',
        court: 'المحكمة الجزائية بالرياض',
        opponent: 'أحد المتعاملين',
        status: 'محكوم بها',
        priority: 'عادية',
        openDate: '2024-06-15',
        description: 'مطالبة جزائية بشأن شيك بدون رصيد بقيمة 120,000 ريال',
        fees: 18000
      },
      {
        id: 'cs-6',
        caseNumber: '4506789',
        title: 'مراجعة وصياغة عقود',
        type: 'استشارات',
        clientId: 'cl-5',
        lawyerId: 'emp-1',
        court: '-',
        opponent: '-',
        status: 'مغلقة',
        priority: 'عادية',
        openDate: '2024-08-20',
        description: 'مراجعة وصياغة مجموعة عقود تجارية للشركة',
        fees: 40000
      }
    ],
    hearings: [
      {
        id: 'h-1',
        caseId: 'cs-1',
        date: futureDate(3),
        time: '10:00',
        court: 'المحكمة التجارية بالرياض - الدائرة الثالثة',
        room: 'قاعة 5',
        result: 'منتظرة',
        notes: 'تقديم المذكرة الجوابية والمستندات'
      },
      {
        id: 'h-2',
        caseId: 'cs-2',
        date: futureDate(7),
        time: '11:30',
        court: 'المحكمة العمالية بالرياض',
        room: 'قاعة 2',
        result: 'منتظرة',
        notes: 'سماع الشهود'
      },
      {
        id: 'h-3',
        caseId: 'cs-4',
        date: futureDate(1),
        time: '09:00',
        court: 'محكمة الأحوال الشخصية بالدمام',
        room: 'قاعة 1',
        result: 'منتظرة',
        notes: 'جلسة مرافعة'
      },
      {
        id: 'h-4',
        caseId: 'cs-1',
        date: pastDate(10),
        time: '10:00',
        court: 'المحكمة التجارية بالرياض - الدائرة الثالثة',
        room: 'قاعة 5',
        result: 'مؤجلة',
        notes: 'تم التأجيل لاستكمال المستندات'
      },
      {
        id: 'h-5',
        caseId: 'cs-5',
        date: pastDate(25),
        time: '12:00',
        court: 'المحكمة الجزائية بالرياض',
        room: 'قاعة 4',
        result: 'صدر حكم',
        notes: 'صدور الحكم لصالح الموكل'
      }
    ],
    appointments: [
      {
        id: 'ap-1',
        title: 'اجتماع مع شركة الإعمار',
        type: 'اجتماع',
        clientId: 'cl-1',
        date: futureDate(2),
        time: '13:00',
        location: 'مقر المكتب',
        notes: 'مناقشة سير القضية التجارية'
      },
      {
        id: 'ap-2',
        title: 'استشارة قانونية',
        type: 'استشارة',
        clientId: 'cl-2',
        date: futureDate(4),
        time: '15:30',
        location: 'مقر المكتب',
        notes: ''
      },
      {
        id: 'ap-3',
        title: 'مكالمة متابعة',
        type: 'مكالمة',
        clientId: 'cl-5',
        date: futureDate(1),
        time: '11:00',
        location: 'هاتفي',
        notes: 'متابعة العقود الشهرية'
      }
    ],
    tasks: [
      {
        id: 'tk-1',
        title: 'إعداد مذكرة جوابية للقضية التجارية',
        caseId: 'cs-1',
        assigneeId: 'emp-1',
        dueDate: futureDate(2),
        priority: 'عالية',
        status: 'قيد التنفيذ',
        notes: ''
      },
      {
        id: 'tk-2',
        title: 'تجهيز قائمة الشهود',
        caseId: 'cs-2',
        assigneeId: 'emp-4',
        dueDate: futureDate(5),
        priority: 'متوسطة',
        status: 'جديدة',
        notes: ''
      },
      {
        id: 'tk-3',
        title: 'مراجعة عقد التوريد',
        caseId: 'cs-3',
        assigneeId: 'emp-1',
        dueDate: futureDate(6),
        priority: 'متوسطة',
        status: 'جديدة',
        notes: ''
      },
      {
        id: 'tk-4',
        title: 'متابعة سداد الفاتورة المتأخرة',
        caseId: '',
        assigneeId: 'emp-6',
        dueDate: pastDate(2),
        priority: 'عالية',
        status: 'قيد التنفيذ',
        notes: 'فاتورة شركة الإعمار'
      },
      {
        id: 'tk-5',
        title: 'أرشفة مستندات القضية المغلقة',
        caseId: 'cs-6',
        assigneeId: 'emp-5',
        dueDate: pastDate(8),
        priority: 'منخفضة',
        status: 'منجزة',
        notes: ''
      }
    ],
    documents: [
      {
        id: 'd-1',
        name: 'عقد المقاولة الأصلي',
        type: 'عقد',
        caseId: 'cs-1',
        clientId: 'cl-1',
        date: '2024-09-02',
        notes: 'نسخة موثقة'
      },
      {
        id: 'd-2',
        name: 'صحيفة الدعوى',
        type: 'صحيفة دعوى',
        caseId: 'cs-1',
        clientId: 'cl-1',
        date: '2024-09-05',
        notes: ''
      },
      {
        id: 'd-3',
        name: 'الوكالة الشرعية',
        type: 'وكالة',
        caseId: 'cs-4',
        clientId: 'cl-4',
        date: '2024-12-01',
        notes: ''
      },
      {
        id: 'd-4',
        name: 'كشف حساب بنكي',
        type: 'مستند',
        caseId: 'cs-5',
        clientId: 'cl-1',
        date: '2024-06-16',
        notes: 'دليل في القضية'
      }
    ],
    invoices: [
      {
        id: 'inv-1',
        number: 'INV-2024-001',
        clientId: 'cl-1',
        caseId: 'cs-1',
        issueDate: '2024-09-10',
        dueDate: '2024-09-30',
        amount: 60000,
        paid: 30000,
        status: 'مدفوعة جزئياً',
        description: 'أتعاب القضية التجارية - الدفعة الأولى'
      },
      {
        id: 'inv-2',
        number: 'INV-2024-002',
        clientId: 'cl-3',
        caseId: 'cs-3',
        issueDate: '2025-01-10',
        dueDate: '2025-01-25',
        amount: 35000,
        paid: 0,
        status: 'متأخرة',
        description: 'أتعاب قضية التوريد'
      },
      {
        id: 'inv-3',
        number: 'INV-2024-003',
        clientId: 'cl-5',
        caseId: 'cs-6',
        issueDate: '2024-08-25',
        dueDate: '2024-09-05',
        amount: 40000,
        paid: 40000,
        status: 'مدفوعة',
        description: 'أتعاب مراجعة وصياغة العقود'
      },
      {
        id: 'inv-4',
        number: 'INV-2024-004',
        clientId: 'cl-4',
        caseId: 'cs-4',
        issueDate: futureDate(0),
        dueDate: futureDate(15),
        amount: 20000,
        paid: 0,
        status: 'غير مدفوعة',
        description: 'أتعاب دعوى الأحوال الشخصية'
      }
    ],
    expenses: [
      {
        id: 'ex-1',
        title: 'رسوم رفع دعوى',
        category: 'رسوم قضائية',
        amount: 1500,
        date: '2024-09-01',
        caseId: 'cs-1',
        notes: ''
      },
      {
        id: 'ex-2',
        title: 'إيجار المكتب الشهري',
        category: 'إيجار',
        amount: 15000,
        date: futureDate(-5),
        caseId: '',
        notes: ''
      },
      {
        id: 'ex-3',
        title: 'اشتراك قاعدة الأنظمة',
        category: 'اشتراكات',
        amount: 3000,
        date: pastDate(15),
        caseId: '',
        notes: 'اشتراك سنوي'
      },
      {
        id: 'ex-4',
        title: 'رسوم خبير',
        category: 'رسوم قضائية',
        amount: 5000,
        date: pastDate(20),
        caseId: 'cs-3',
        notes: ''
      }
    ],
    contracts: [
      {
        id: 'ct-1',
        title: 'عقد استشارات قانونية سنوي',
        clientId: 'cl-5',
        type: 'استشارات',
        value: 120000,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        status: 'ساري',
        notes: 'تجديد تلقائي'
      },
      {
        id: 'ct-2',
        title: 'عقد تمثيل قانوني',
        clientId: 'cl-1',
        type: 'تمثيل',
        value: 200000,
        startDate: '2024-06-01',
        endDate: '2025-06-01',
        status: 'ساري',
        notes: ''
      },
      {
        id: 'ct-3',
        title: 'عقد خدمات قانونية',
        clientId: 'cl-3',
        type: 'خدمات',
        value: 50000,
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        status: 'منتهي',
        notes: ''
      }
    ]
  }
}

function futureDate(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function pastDate(days: number): string {
  return futureDate(-days)
}
