import React from 'react';
import { Pair } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface RingMatchCardProps {
  pair: Pair;
  onRedWin: () => void;
  onBlueWin: () => void;
  onDraw: () => void;
  isLoading?: boolean;
}

export function RingMatchCard({
  pair,
  onRedWin,
  onBlueWin,
  onDraw,
  isLoading = false,
}: RingMatchCardProps) {
  const isFinished = pair.status === 'finished';
  const borderColor =
    {
      pending: 'border-blue-500',
      in_ring: 'border-yellow-500',
      finished: 'border-green-500',
    }[pair.status] || 'border-gray-500';

  const bgColor = isFinished ? 'bg-green-50 dark:bg-green-950' : 'bg-white dark:bg-slate-900';

  return (
    <Card
      className={`
        relative border-4 ${borderColor} ${bgColor}
        overflow-hidden transition-all duration-300
        hover:shadow-lg
      `}
    >
      <div className="p-6">
        {/* Статус пары */}
        {isFinished && (
          <div className="absolute top-3 right-3 px-3 py-1 bg-green-500 text-white text-xs font-bold rounded">
            ✓ Завершено
          </div>
        )}

        {/* Основной контент */}
        <div className="flex items-center justify-between gap-6">
          {/* Красный угол (Fighter 1) */}
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div className="w-3 h-12 bg-red-500 rounded-sm"></div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                  {pair.fighter1.full_name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {pair.fighter1.club_name}
                </p>
                <div className="flex gap-4 mt-1 text-xs text-gray-500 dark:text-gray-500">
                  <span>⚖️ {pair.fighter1.weight_kg} кг</span>
                  <span>🥊 {pair.fighter1.fights_count} боёв</span>
                </div>
              </div>
            </div>
          </div>

          {/* VS посередине */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-2xl font-black text-gray-300 dark:text-gray-600">VS</div>
            <div className="text-xs text-gray-500">
              {pair.fighter1.category}
            </div>
          </div>

          {/* Синий угол (Fighter 2) */}
          <div className="flex-1">
            <div className="flex items-center justify-end gap-3">
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white text-right">
                  {pair.fighter2.full_name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 text-right">
                  {pair.fighter2.club_name}
                </p>
                <div className="flex gap-4 justify-end mt-1 text-xs text-gray-500 dark:text-gray-500">
                  <span>🥊 {pair.fighter2.fights_count} боёв</span>
                  <span>⚖️ {pair.fighter2.weight_kg} кг</span>
                </div>
              </div>
              <div className="w-3 h-12 bg-blue-500 rounded-sm"></div>
            </div>
          </div>
        </div>

        {/* Результат (если боя завершён) */}
        {isFinished && pair.result && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Победил:{' '}
              <span className="text-lg font-bold">
                {pair.result === 'fighter1' ? pair.fighter1.full_name : 
                 pair.result === 'fighter2' ? pair.fighter2.full_name :
                 'Ничья'}
              </span>
            </p>
          </div>
        )}

        {/* Кнопки управления результатом */}
        {!isFinished && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
            <Button
              onClick={onRedWin}
              disabled={isLoading}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold"
            >
              Победил красный
            </Button>
            <Button
              onClick={onDraw}
              disabled={isLoading}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold"
            >
              Ничья
            </Button>
            <Button
              onClick={onBlueWin}
              disabled={isLoading}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold"
            >
              Победил синий
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
