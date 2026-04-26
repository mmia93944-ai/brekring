'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            🛡️ Админ-панель
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Выберите раздел для управления турниром
          </p>
        </div>

        <Link href="/admin/dashboard">
          <Button className="w-full mb-4 py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white">
            ➜ Перейти на главную панель
          </Button>
        </Link>
      </div>
    </div>
  );
}
