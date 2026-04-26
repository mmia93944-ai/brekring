import { NextRequest, NextResponse } from 'next/server';
import { generatePairs, findReplacementCandidates, analyzePairingResults } from '@/lib/pairing-algorithm';

import { participantsStore } from '@/store/participants';
import { pairsStore } from '@/store/pairs';

/**
 * POST /api/pairs/generate
 * Автоматически сгенерировать пары на основе алгоритма подбора
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { eventId } = body;

    if (!eventId) {
      return NextResponse.json(
        { error: 'Требуется eventId' },
        { status: 400 }
      );
    }

    // Получаем всех участников события
    const allParticipants = participantsStore.getAll().filter((p) => p.event_id === eventId);

    if (allParticipants.length < 2) {
      return NextResponse.json(
        { error: 'Недостаточно участников для создания пар (минимум 2)' },
        { status: 400 }
      );
    }

    // Генерируем пары
    const generatedPairs = generatePairs(allParticipants);

    // Устанавливаем eventId и сохраняем
    const pairsWithEvent = generatedPairs.map((pair) => ({
      ...pair,
      event_id: eventId,
      id: `pair-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));

    pairsWithEvent.forEach((pair) => pairsStore.add(pair));

    // Анализируем результаты
    const analysis = analyzePairingResults(allParticipants, pairsWithEvent);

    return NextResponse.json(
      {
        success: true,
        pairs: pairsWithEvent,
        analysis,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error generating pairs:', error);
    return NextResponse.json(
      { error: 'Ошибка при генерации пар' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/pairs
 * Получить все пары события
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    let pairs = pairsStore.getAll();

    if (eventId) {
      pairs = pairs.filter((p) => p.event_id === eventId);
    }

    return NextResponse.json(pairs);
  } catch (error) {
    console.error('Error fetching pairs:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке пар' },
      { status: 500 }
    );
  }
}
