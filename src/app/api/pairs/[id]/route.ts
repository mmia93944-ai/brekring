import { NextRequest, NextResponse } from 'next/server';
import { pairsStore } from '@/store/pairs';

/**
 * GET /api/pairs/[id]
 * Получить одну пару
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pair = pairsStore.getById(params.id);

    if (!pair) {
      return NextResponse.json(
        { error: 'Пара не найдена' },
        { status: 404 }
      );
    }

    return NextResponse.json(pair);
  } catch (error) {
    console.error('Error fetching pair:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке пары' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/pairs/[id]
 * Обновить пару (результат, статус и т.д.)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const pair = pairsStore.getById(params.id);

    if (!pair) {
      return NextResponse.json(
        { error: 'Пара не найдена' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status, result, result_notes } = body;

    const updated = {
      ...pair,
      ...(status && { status }),
      ...(result && { result }),
      ...(result_notes && { result_notes }),
      updated_at: new Date().toISOString(),
    };

    pairsStore.update(params.id, updated);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating pair:', error);
    return NextResponse.json(
      { error: 'Ошибка при обновлении пары' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/pairs/[id]
 * Удалить пару
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    pairsStore.delete(params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting pair:', error);
    return NextResponse.json(
      { error: 'Ошибка при удалении пары' },
      { status: 500 }
    );
  }
}
