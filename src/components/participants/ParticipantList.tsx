import React from 'react';
import { Participant } from '@/types';
import { Card } from '@/components/ui/card';

interface ParticipantListProps {
  participants: Participant[];
  isLoading?: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export function ParticipantList({
  participants,
  isLoading = false,
  onDelete,
  onEdit,
}: ParticipantListProps) {
  if (participants.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          Нет участников
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg font-semibold text-sm">
        <div className="col-span-3">Имя</div>
        <div className="col-span-1">Возраст</div>
        <div className="col-span-1">Вес, кг</div>
        <div className="col-span-1">Клуб</div>
        <div className="col-span-1">Боёв</div>
        <div className="col-span-1">Категория</div>
        <div className="col-span-3 text-right">Действия</div>
      </div>

      {participants.map((participant) => (
        <Card
          key={participant.id}
          className="p-3 grid grid-cols-12 gap-2 items-center hover:shadow-md transition-shadow"
        >
          <div className="col-span-3">
            <p className="font-medium text-gray-900 dark:text-white">
              {participant.full_name}
            </p>
          </div>
          <div className="col-span-1 text-sm text-gray-600 dark:text-gray-400">
            {participant.age}
          </div>
          <div className="col-span-1 text-sm text-gray-600 dark:text-gray-400">
            {participant.weight_kg}
          </div>
          <div className="col-span-1 text-sm text-gray-600 dark:text-gray-400">
            {participant.club_name}
          </div>
          <div className="col-span-1 text-sm text-gray-600 dark:text-gray-400">
            {participant.fights_count}
          </div>
          <div className="col-span-1">
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 text-xs font-semibold rounded">
              {participant.category}
            </span>
          </div>
          <div className="col-span-3 flex justify-end gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(participant.id)}
                disabled={isLoading}
                className="px-2 py-1 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
              >
                Редактировать
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(participant.id)}
                disabled={isLoading}
                className="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
              >
                Удалить
              </button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
