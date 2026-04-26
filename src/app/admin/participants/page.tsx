'use client';

import React, { useState, useEffect } from 'react';
import { Participant } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ParticipantForm } from '@/components/participants/ParticipantForm';
import { ParticipantList } from '@/components/participants/ParticipantList';

const EVENT_ID = 'open-ring-2024'; // Временно, потом из параметров

export default function AdminParticipantsPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Загружаем участников
  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/participants?eventId=${EVENT_ID}`);
      if (res.ok) {
        const data = await res.json();
        setParticipants(data);
      }
    } catch (error) {
      console.error('Error loading participants:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddParticipant = async (formData: any) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/participants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, event_id: EVENT_ID }),
      });

      if (res.ok) {
        await loadParticipants();
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error adding participant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteParticipant = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этого участника?')) return;

    try {
      setIsLoading(true);
      const res = await fetch(`/api/participants/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await loadParticipants();
      }
    } catch (error) {
      console.error('Error deleting participant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Управление участниками
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Всего участников: {participants.length}
          </p>
        </div>

        {/* Кнопка добавления */}
        {!showForm && (
          <Button
            onClick={() => setShowForm(true)}
            className="mb-6 bg-green-600 hover:bg-green-700 text-white"
          >
            ➕ Добавить участника
          </Button>
        )}

        {/* Форма добавления */}
        {showForm && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Добавить нового участника
              </h2>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
              >
                Отмена
              </Button>
            </div>
            <ParticipantForm
              onSubmit={handleAddParticipant}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Список участников */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Список участников
          </h2>
          <ParticipantList
            participants={participants}
            isLoading={isLoading}
            onDelete={handleDeleteParticipant}
          />
        </div>

        {/* Статистика по категориям */}
        {participants.length > 0 && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {['9-13', '14-16', '17-18', '19-50'].map((category) => {
              const count = participants.filter((p) => p.category === category as any).length;
              return (
                <Card key={category} className="p-4 text-center">
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {category} лет
                  </p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {count}
                  </p>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
