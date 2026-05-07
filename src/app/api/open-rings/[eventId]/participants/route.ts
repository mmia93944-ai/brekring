import { NextRequest, NextResponse } from 'next/server';
import { getApplicationsForEvent } from '@/lib/supabase/services';
import { useClubStore, selectApplicationsForEvent } from '@/store/useClubStore';

/**
 * GET /api/open-rings/[eventId]/participants
 * 
 * Публичный API для получения списка участников открытого ринга.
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

    let participants: any[] = [];

    if (isSupabaseEnabled) {
      // Получаем данные из Supabase
      participants = await getApplicationsForEvent(eventId);
    } else {
      // Получаем данные из локального хранилища (Zustand)
      const allApplications = useClubStore.getState().applications;
      participants = selectApplicationsForEvent(allApplications, eventId);
    }

    // Форматируем ответ для публичного API
    const publicParticipants = participants.map((app) => ({
      id: app.id,
      fullName: app.fullName,
      age: app.age,
      club: app.club,
      weightKg: app.weightKg,
      fightsTotal: app.fightsTotal,
      winsTotal: app.winsTotal,
      experienceYears: app.experienceYears,
      experienceMonths: app.experienceMonths,
      // Не включаем контактные данные для публичного доступа
      createdAt: app.createdAt,
    }));

    // Добавляем CORS заголовки
    const response = NextResponse.json({
      success: true,
      eventId,
      participants: publicParticipants,
      count: publicParticipants.length,
    });

    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  } catch (error) {
    console.error('Error fetching participants:', error);
    
    const response = NextResponse.json(
      {
        success: false,
        error: 'Ошибка при загрузке участников',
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
 * OPTIONS /api/open-rings/[eventId]/participants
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