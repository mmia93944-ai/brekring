'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const adminSections = [
    {
      title: 'Управление участниками',
      description: 'Добавление, редактирование и удаление участников турнира',
      icon: '👥',
      href: '/admin/participants',
      color: 'bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700',
    },
    {
      title: 'Управление парами',
      description: 'Автоматическая генерация пар, ручное редактирование',
      icon: '🥊',
      href: '/admin/pairs',
      color: 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700',
    },
    {
      title: 'Живой ринг',
      description: 'Управление боями, ввод результатов в реальном времени',
      icon: '🔴',
      href: '/admin/ring',
      color: 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700',
    },
    {
      title: 'История результатов',
      description: 'Просмотр завершённых боёв, экспорт в PDF и JSON',
      icon: '📊',
      href: '/admin/tournament-results',
      color: 'bg-purple-50 dark:bg-purple-900 border-purple-200 dark:border-purple-700',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Заголовок */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            🛡️ Панель администратора
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Управление боксёрским турниром — участники, пары, результаты
          </p>
        </div>

        {/* Сетка разделов */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {adminSections.map((section) => (
            <Link key={section.href} href={section.href}>
              <Card
                className={`
                  h-full p-6 border-2 transition-all duration-300
                  hover:shadow-lg hover:scale-105
                  cursor-pointer
                  ${section.color}
                `}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{section.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {section.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      {section.description}
                    </p>
                    <Button className="w-full bg-gray-600 hover:bg-gray-700 text-white">
                      Открыть →
                    </Button>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Справка */}
        <Card className="p-6 bg-amber-50 dark:bg-amber-900 border-2 border-amber-200 dark:border-amber-700">
          <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100 mb-3">
            📖 Справка по использованию
          </h3>
          <ul className="space-y-2 text-sm text-amber-800 dark:text-amber-100">
            <li>
              <strong>1. Участники:</strong> Сначала добавьте всех участников турнира
            </li>
            <li>
              <strong>2. Пары:</strong> Используйте автогенерацию для создания справедливых пар
            </li>
            <li>
              <strong>3. Ринг:</strong> На этапе турнира следите за боями и вводите результаты
            </li>
            <li>
              <strong>4. Результаты:</strong> После турнира просмотрите историю и экспортируйте данные
            </li>
          </ul>

          <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded border border-amber-200 dark:border-amber-700">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              <strong>Примечание:</strong> Система использует in-memory store для демонстрации. 
              В продакшене подключите реальную БД (Supabase, PostgreSQL и т.д.)
            </p>
          </div>
        </Card>

        {/* Быстрые ссылки */}
        <div className="mt-8 p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">🔗 Для участников</h3>
          <Link href="/my-pair">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Просмотр моей пары →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
