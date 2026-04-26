// Тестовые данные для демонстрации системы

export const testParticipants = [
  // Категория 14-16 лет
  {
    id: 'p1',
    full_name: 'Иван Петров',
    age: 14,
    weight_kg: 52.5,
    fights_count: 3,
    club_name: 'Спарта',
    category: '14-16' as const,
  },
  {
    id: 'p2',
    full_name: 'Сергей Иванов',
    age: 15,
    weight_kg: 53.0,
    fights_count: 2,
    club_name: 'Олимп',
    category: '14-16' as const,
  },
  {
    id: 'p3',
    full_name: 'Максим Сидоров',
    age: 16,
    weight_kg: 54.0,
    fights_count: 4,
    club_name: 'Динамо',
    category: '14-16' as const,
  },
  {
    id: 'p4',
    full_name: 'Дмитрий Морозов',
    age: 14,
    weight_kg: 51.5,
    fights_count: 2,
    club_name: 'Звезда',
    category: '14-16' as const,
  },

  // Категория 17-18 лет
  {
    id: 'p5',
    full_name: 'Алексей Новиков',
    age: 17,
    weight_kg: 68.0,
    fights_count: 5,
    club_name: 'Спарта',
    category: '17-18' as const,
  },
  {
    id: 'p6',
    full_name: 'Виктор Соколов',
    age: 18,
    weight_kg: 70.5,
    fights_count: 7,
    club_name: 'Олимп',
    category: '17-18' as const,
  },
  {
    id: 'p7',
    full_name: 'Павел Волков',
    age: 17,
    weight_kg: 69.0,
    fights_count: 4,
    club_name: 'Динамо',
    category: '17-18' as const,
  },

  // Категория 19-50 лет
  {
    id: 'p8',
    full_name: 'Олег Смирнов',
    age: 25,
    weight_kg: 80.0,
    fights_count: 15,
    club_name: 'Спарта',
    category: '19-50' as const,
  },
  {
    id: 'p9',
    full_name: 'Константин Белов',
    age: 28,
    weight_kg: 81.0,
    fights_count: 12,
    club_name: 'Олимп',
    category: '19-50' as const,
  },
];

export function loadTestData() {
  // Это функция для загрузки тестовых данных в store
  // Используется только для демонстрации
  console.log('Тестовые данные готовы к загрузке');
}
