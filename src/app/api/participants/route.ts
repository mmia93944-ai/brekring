import { NextRequest, NextResponse } from 'next/server';
import { getAgeCategory } from '@/lib/pairing-algorithm';

// Примечание: В продакшене это должна быть реальная БД (Supabase, PostgreSQL и т.д.)
// Здесь используется простой store для демонстрации

import { participantsStore } from '@/store/participants';

/**
 * GET /api/participants
 * Получить всех участников или по событию
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    let participants = participantsStore.getAll();

    if (eventId) {
      participants = participants.filter((p) => p.event_id === eventId);
    }

    return NextResponse.json(participants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке участников' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/participants
 * Создать нового участника
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { full_name, age, weight_kg, fights_count, club_name, event_id } = body;

    // Валидация
    if (!full_name || age == null || weight_kg == null || !club_name || !event_id) {
      return NextResponse.json(
        { error: 'Отсутствуют обязательные поля' },
        { status: 400 }
      );
    }

    if (age < 9 || age > 50) {
      return NextResponse.json(
        { error: 'Возраст должен быть от 9 до 50 лет' },
        { status: 400 }
      );
    }

    if (weight_kg < 20 || weight_kg > 150) {
      return NextResponse.json(
        { error: 'Вес должен быть от 20 до 150 кг' },
        { status: 400 }
      );
    }

    const category = getAgeCategory(age);

    const newParticipant = {
      id: `participant-${Date.now()}`,
      full_name,
      age,
      weight_kg,
      fights_count: fights_count || 0,
      club_name,
      category,
      event_id,
      created_at: new Date().toISOString(),
    };

    participantsStore.add(newParticipant);

    return NextResponse.json(newParticipant, { status: 201 });
  } catch (error) {
    console.error('Error creating participant:', error);
    return NextResponse.json(
      { error: 'Ошибка при создании участника' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/participants/[id]
 * Обновить участника
 */
export async function PUT(request: NextRequest) {
  try {
    const { pathname } = new URL(request.url);
    const id = pathname.split('/').pop();

    if (!id) {
      return NextResponse.json(
        { error: 'ID участника не найден' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { full_name, age, weight_kg, fights_count, club_name } = body;

    const participant = participantsStore.getById(id);
    if (!participant) {
      return NextResponse.json(
        { error: 'Участник не найден' },
        { status: 404 }
      );
    }

    const updated = {
      ...participant,
      full_name: full_name || participant.full_name,
      age: age != null ? age : participant.age,
      weight_kg: weight_kg != null ? weight_kg : participant.weight_kg,
      fights_count: fights_count != null ? fights_count : participant.fights_count,
      club_name: club_name || participant.club_name,
    };

    updated.category = getAgeCategory(updated.age);

    participantsStore.update(id, updated);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating participant:', error);
    return NextResponse.json(
      { error: 'Ошибка при обновлении участника' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/participants/[id]
 * Удалить участника
 */
export async function DELETE(request: NextRequest) {
  try {
    const { pathname } = new URL(request.url);
    const id = pathname.split('/').pop();

    if (!id) {
      return NextResponse.json(
        { error: 'ID участника не найден' },
        { status: 400 }
      );
    }

    participantsStore.delete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting participant:', error);
    return NextResponse.json(
      { error: 'Ошибка при удалении участника' },
      { status: 500 }
    );
  }
}
