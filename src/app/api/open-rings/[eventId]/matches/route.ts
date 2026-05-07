import { NextRequest, NextResponse } from 'next/server';
import { getMatchesForEvent } from '@/lib/supabase/services';
import { useClubStore, selectMatchesForEvent } from '@/store/useClubStore';

/**
 * GET /api/open-rings/[eventId]/matches
 * 
 * Публичный API для получения состава пар (матчей) открытого ринга.
 * Доступно для всех сторонних клиентов.
 * 
 * Данные берутся из Supabase (если настроен) или из локального хранилища.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { eventId: string } }
) {
  const eventId = params.eventId;
  
  try {
    // Проверяем, настроен ли Supabase
    const isSupabaseEnabled = !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL && 
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    let matches: any[] = [];

    if (isSupabaseEnabled) {
      // Получаем данные из Supabase
      matches = await getMatchesForEvent(eventId);
    } else {
      // Получаем данные из локального хранилища (Zustand)
      const allMatches = useClubStore.getState().matches;
      matches = selectMatchesForEvent(allMatches, eventId);
    }

    // Форматируем ответ для публичного API
    const publicMatches = matches.map((match) => ({
      id: match.id,
      order: match.order,
      red: {
        fullName: match.red.fullName,
        club: match.red.club,
        age: (match.red as any).age,
        weightKg: (match.red as any).weightKg,
        fightsTotal: (match.red as any).fightsTotal,
        winsTotal: (match.red as any).winsTotal,
      },
      blue: {
        fullName: match.blue.fullName,
        club: match.blue.club,
        age: (match.blue as any).age,
        weightKg: (match.blue as any).weightKg,
        fightsTotal: (match.blue as any).fightsTotal,
        winsTotal: (match.blue as any).winsTotal,
      },
      result: match.result,
    }));

    // Добавляем CORS заголовки
    const response = NextResponse.json({
      success: true,
      eventId,
      matches: publicMatches,
      count: publicMatches.length,
    });

    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  } catch (error) {
    console.error('Error fetching matches:', error);
    
    const response = NextResponse.json(
      {
        success: false,
        error: 'Ошибка при загрузке состава пар',
      },
      { status: 500 }
    );

    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  }
}

/**
 * OPTIONS /api/open-rings/[eventId]/matches
 * 
 * Обработка preflight запросов для CORS
 */
export async function OPTIONS() {
  const response = new NextResponse(null, { status: 204 });
  
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  response.headers.set('Access-Control-Max-Age', '86400');
  
  return response;
}