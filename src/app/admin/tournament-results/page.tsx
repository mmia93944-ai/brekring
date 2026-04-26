'use client';

import React, { useState, useEffect } from 'react';
import { Pair } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { exportPairsToPDF } from '@/lib/pdf-export';

const EVENT_ID = 'open-ring-2024';

function exportPairsToJSON(pairs: Pair[]) {
  const data = {
    exportDate: new Date().toISOString(),
    totalPairs: pairs.length,
    finishedPairs: pairs.filter((p) => p.status === 'finished').length,
    pairs: pairs.map((p) => ({
      id: p.id,
      fighter1: {
        id: p.fighter1.id,
        name: p.fighter1.full_name,
        club: p.fighter1.club_name,
        age: p.fighter1.age,
        weight: p.fighter1.weight_kg,
        fights: p.fighter1.fights_count,
      },
      fighter2: {
        id: p.fighter2.id,
        name: p.fighter2.full_name,
        club: p.fighter2.club_name,
        age: p.fighter2.age,
        weight: p.fighter2.weight_kg,
        fights: p.fighter2.fights_count,
      },
      status: p.status,
      result: p.result || null,
    })),
  };

  const element = document.createElement('a');
  element.setAttribute(
    'href',
    'data:text/plain;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2))
  );
  element.setAttribute('download', `pairs-${Date.now()}.json`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export default function AdminResultsPage() {
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadPairs();
  }, []);

  const loadPairs = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/pairs?eventId=${EVENT_ID}`);
      if (res.ok) {
        const data = await res.json();
        setPairs(data.sort((a: Pair, b: Pair) => {
          // Завершённые пары первыми
          if (a.status === 'finished' && b.status !== 'finished') return -1;
          if (a.status !== 'finished' && b.status === 'finished') return 1;
          return 0;
        }));
      }
    } catch (error) {
      console.error('Error loading pairs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      await exportPairsToPDF(pairs, `pairs-${Date.now()}.pdf`);
    } catch (error) {
      console.error('Error exporting:', error);
      alert('Ошибка при экспорте в PDF');
    }
  };

  const finishedPairs = pairs.filter((p) => p.status === 'finished');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📊 История результатов
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Завершённых боёв: {finishedPairs.length} из {pairs.length}
          </p>
        </div>

        {/* Кнопки экспорта */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <Button
            onClick={handleExportPDF}
            disabled={isLoading || pairs.length === 0}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            📄 Экспорт в PDF
          </Button>
          <Button
            onClick={() => exportPairsToJSON(pairs)}
            disabled={isLoading || pairs.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            📋 Экспорт JSON
          </Button>
          <Button
            onClick={loadPairs}
            disabled={isLoading}
            variant="outline"
          >
            🔄 Обновить
          </Button>
        </div>

        {/* Завершённые бои */}
        {finishedPairs.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              ✓ Завершённые бои ({finishedPairs.length})
            </h2>
            <div className="space-y-3">
              {finishedPairs.map((pair, index) => (
                <Card key={pair.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 dark:text-white mb-2">
                        Бой #{index + 1}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400 block text-xs">Красный угол</span>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {pair.fighter1.full_name}
                          </p>
                          <p className="text-xs text-gray-500">{pair.fighter1.club_name}</p>
                        </div>
                        <div className="text-center flex items-center justify-center">
                          <p className="text-gray-400 text-lg">VS</p>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400 block text-xs">Синий угол</span>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {pair.fighter2.full_name}
                          </p>
                          <p className="text-xs text-gray-500">{pair.fighter2.club_name}</p>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Результат</p>
                      <p className="text-lg font-bold px-3 py-1 rounded bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100">
                        {pair.result === 'draw'
                          ? '🤝 Ничья'
                          : pair.result === 'fighter1'
                          ? `✓ Красный`
                          : `✓ Синий`}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Завершённых боёв нет */}
        {finishedPairs.length === 0 && pairs.length > 0 && (
          <Card className="p-8 text-center text-gray-500 dark:text-gray-400">
            <p className="text-lg">⏳ Ещё нет завершённых боёв</p>
            <p className="text-sm mt-2">Пока идёт турнир...</p>
          </Card>
        )}

        {/* Нет пар */}
        {pairs.length === 0 && (
          <Card className="p-8 text-center text-gray-500 dark:text-gray-400">
            <p className="text-lg">Пар не найдено</p>
          </Card>
        )}

        {/* Статистика */}
        {pairs.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 bg-blue-50 dark:bg-blue-900">
              <p className="text-sm text-gray-600 dark:text-gray-400">Всего пар</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{pairs.length}</p>
            </Card>
            <Card className="p-4 bg-green-50 dark:bg-green-900">
              <p className="text-sm text-gray-600 dark:text-gray-400">Завершено</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{finishedPairs.length}</p>
            </Card>
            <Card className="p-4 bg-orange-50 dark:bg-orange-900">
              <p className="text-sm text-gray-600 dark:text-gray-400">Процент</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {pairs.length > 0 ? ((finishedPairs.length / pairs.length) * 100).toFixed(1) : 0}%
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
