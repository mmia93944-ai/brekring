import { NextRequest, NextResponse } from 'next/server';

const twilio = require('twilio');

/**
 * API маршрут для отправки SMS через Twilio
 * POST /api/send-sms
 * 
 * Требуемые переменные окружения:
 * - TWILIO_ACCOUNT_SID
 * - TWILIO_AUTH_TOKEN
 * - TWILIO_PHONE_NUMBER
 */

export async function POST(request: NextRequest) {
  try {
    // Получаем параметры из запроса
    const { toNumber, message } = await request.json();

    // Валидация
    if (!toNumber || !message) {
      return NextResponse.json(
        { error: 'Номер телефона и сообщение обязательны' },
        { status: 400 }
      );
    }

    // Проверяем переменные окружения
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      console.error('Отсутствуют переменные окружения Twilio');
      return NextResponse.json(
        { error: 'Сервер не настроен' },
        { status: 500 }
      );
    }

    // Создаём Twilio клиент
    const client = twilio(accountSid, authToken);

    // Отправляем SMS
    const sms = await client.messages.create({
      body: message,
      from: fromNumber,
      to: toNumber,
    });

    return NextResponse.json({
      success: true,
      messageId: sms.sid,
      status: sms.status,
    });
  } catch (error: any) {
    console.error('Ошибка отправки SMS:', error);
    
    return NextResponse.json(
      { 
        error: 'Ошибка отправки SMS',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
