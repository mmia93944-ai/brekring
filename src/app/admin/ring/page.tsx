'use client';

import React, { useState, useEffect } from 'react';
import { Pair } from '@/types';
import { Button } from '@/components/ui/button';
import { RingMatchCard } from '@/components/ring/RingMatchCard';

const EVENT_ID = 'open-ring-2024';

export default function AdminRingPage() {
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_ring' | 'finished'>('all');

  useEffect(() => {
    loadPairs();
    // Обновляем каждые 3 секунды (в реальном приложении используем WebSocket или Supabase Realtime)
    const interval = setInterval(loadPairs, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadPairs = async () => {
    try {
      const res = await fetch(`/api/pairs?eventId=${EVENT_ID}`);
      if (res.ok) {
        const data = await res.json();
        setPairs(data);
      }
    } catch (error) {
      console.error('Error loading pairs:', error);
    }
  };

  const handleResult = async (pairId: string, result: 'fighter1' | 'fighter2' | 'draw') => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/pairs/${pairId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'finished',
          result,
        }),
      });

      if (res.ok) {
        await loadPairs();
      }
    } catch (error) {
      console.error('Error updating pair:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPairs = pairs.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const stats = {
    total: pairs.length,
    pending: pairs.filter((p) => p.status === 'pending').length,
    in_ring: pairs.filter((p) => p.status === 'in_ring').length,
    finished: pairs.filter((p) => p.status === 'finished').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Заголовок */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🥊 Живой ринг
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Управление боями и результатами в реальном времени
          </p>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Всего пар</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Ожидание</p>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">На ринге</p>
            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{stats.in_ring}</p>
          </div>
          <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Завершено</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.finished}</p>
          </div>
        </div>

        {/* Фильтры */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {(['all', 'pending', 'in_ring', 'finished'] as const).map((f) => (
            <Button
              key={f}
              onClick={() => setFilter(f)}
              className={
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600'
              }
            >
              {f === 'all' && 'Все пары'}
              {f === 'pending' && 'Ожидание'}
              {f === 'in_ring' && 'На ринге'}
              {f === 'finished' && 'Завершено'}
            </Button>
          ))}

          <Button
            onClick={loadPairs}
            disabled={isLoading}
            className="ml-auto bg-gray-600 hover:bg-gray-700 text-white"
          >
            🔄 Обновить
          </Button>
        </div>

        {/* Список пар */}
        <div className="space-y-4">
          {filteredPairs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg text-center text-gray-500 dark:text-gray-400">
              Нет пар по выбранному фильтру
            </div>
          ) : (
            filteredPairs.map((pair, index) => (
              <div key={pair.id}>
                <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
                  Бой #{index + 1}
                </div>
                <RingMatchCard
                  pair={pair}
                  isLoading={isLoading}
                  onRedWin={() => handleResult(pair.id, 'fighter1')}
                  onBlueWin={() => handleResult(pair.id, 'fighter2')}
                  onDraw={() => handleResult(pair.id, 'draw')}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
