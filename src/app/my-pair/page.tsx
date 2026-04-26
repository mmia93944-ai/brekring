'use client';

import React, { useState, useEffect } from 'react';
import { Pair } from '@/types';
import { Card } from '@/components/ui/card';
import { RingMatchCard } from '@/components/ring/RingMatchCard';

const EVENT_ID = 'open-ring-2024';

export default function MyPairPage() {
  const [myPair, setMyPair] = useState<Pair | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [participantId, setParticipantId] = useState<string | null>(null);

  useEffect(() => {
    // Получаем ID участника из localStorage или параметров
    const id = localStorage.getItem('participantId') || new URLSearchParams(window.location.search).get('id');
    if (id) {
      setParticipantId(id);
      loadMyPair(id);
    } else {
      setIsLoading(false);
    }
  }, []);

  // Обновляем каждые 2 секунды
  useEffect(() => {
    if (!participantId) return;

    const interval = setInterval(() => {
      loadMyPair(participantId);
    }, 2000);

    return () => clearInterval(interval);
  }, [participantId]);

  const loadMyPair = async (id: string) => {
    try {
      const res = await fetch(`/api/pairs?eventId=${EVENT_ID}`);
      if (res.ok) {
        const pairs = await res.json();
        const pair = pairs.find(
          (p: Pair) => p.fighter1_id === id || p.fighter2_id === id
        );
        setMyPair(pair || null);
      }
    } catch (error) {
      console.error('Error loading pair:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!participantId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Привет, боец! 🥊
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Для того чтобы увидеть вашу пару, необходимо авторизироваться. Используйте ссылку, которая была отправлена вам.
          </p>
          <p className="text-sm text-gray-500">Если у вас есть ID, передайте его в адресную строку: ?id=your_id</p>
        </Card>
      </div>
    );
  }

  if (!myPair) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Боёв ещё нет
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Пожалуйста, подождите. Организаторы турнира составляют пары. Эта страница будет автоматически обновляться.
          </p>
        </Card>
      </div>
    );
  }

  const isMe1 = myPair.fighter1_id === participantId;
  const meData = isMe1 ? myPair.fighter1 : myPair.fighter2;
  const opponentData = isMe1 ? myPair.fighter2 : myPair.fighter1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Приветствие */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Ваша пара 🥊
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {meData.full_name}, вы встречаетесь с {opponentData.full_name}
          </p>
        </div>

        {/* Информация о себе */}
        <Card className="mb-8 p-6 bg-blue-50 dark:bg-blue-900">
          <h2 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-4">
            Вы: {meData.full_name}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-300">Клуб</p>
              <p className="font-semibold text-blue-900 dark:text-blue-100">
                {meData.club_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-300">Возраст</p>
              <p className="font-semibold text-blue-900 dark:text-blue-100">
                {meData.age} лет
              </p>
            </div>
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-300">Вес</p>
              <p className="font-semibold text-blue-900 dark:text-blue-100">
                {meData.weight_kg} кг
              </p>
            </div>
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-300">Боёв</p>
              <p className="font-semibold text-blue-900 dark:text-blue-100">
                {meData.fights_count}
              </p>
            </div>
          </div>
        </Card>

        {/* Главная карточка пары */}
        <div className="mb-8">
          <RingMatchCard
            pair={myPair}
            onRedWin={() => {}}
            onBlueWin={() => {}}
            onDraw={() => {}}
          />
        </div>

        {/* Информация о сопернике */}
        <Card className="p-6 bg-red-50 dark:bg-red-900">
          <h2 className="text-xl font-bold text-red-900 dark:text-red-100 mb-4">
            Ваш соперник: {opponentData.full_name}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-red-700 dark:text-red-300">Клуб</p>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {opponentData.club_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-red-700 dark:text-red-300">Возраст</p>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {opponentData.age} лет
              </p>
            </div>
            <div>
              <p className="text-sm text-red-700 dark:text-red-300">Вес</p>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {opponentData.weight_kg} кг
              </p>
            </div>
            <div>
              <p className="text-sm text-red-700 dark:text-red-300">Боёв</p>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {opponentData.fights_count}
              </p>
            </div>
          </div>
        </Card>

        {/* Статус пары */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Статус боя</p>
          <p className={`text-lg font-bold px-4 py-2 rounded inline-block ${
            myPair.status === 'finished'
              ? 'bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-100'
              : myPair.status === 'in_ring'
              ? 'bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-100'
              : 'bg-blue-200 text-blue-900 dark:bg-blue-900 dark:text-blue-100'
          }`}>
            {myPair.status === 'finished' && '✓ Боя завершён'}
            {myPair.status === 'in_ring' && '🟡 На ринге'}
            {myPair.status === 'pending' && '⏳ Ожидание'}
          </p>

          {myPair.status === 'finished' && myPair.result && (
            <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded">
              <p className="font-semibold text-gray-900 dark:text-white">
                Результат: {myPair.result === 'draw' ? 'Ничья' : `Победил ${myPair.result === 'fighter1' ? (isMe1 ? 'я' : 'соперник') : (isMe1 ? 'соперник' : 'я')}`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
