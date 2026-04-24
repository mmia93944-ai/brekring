/**
 * Пример: Как использовать SMS отправку в форме регистрации
 * 
 * Это пример кода - вставьте нужные части в ваш компонент
 */

'use client';

import { useState } from 'react';

interface SendSmsParams {
  toNumber: string;
  message: string;
}

/**
 * Функция для отправки SMS
 */
async function sendSms(params: SendSmsParams): Promise<{ success: boolean; messageId?: string }> {
  try {
    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка отправки SMS');
    }

    return { success: true, messageId: data.messageId };
  } catch (error) {
    console.error('Ошибка SMS:', error);
    return { success: false };
  }
}

/**
 * Пример компонента с регистрацией и SMS
 */
export function RegistrationFormWithSms() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // 1. Проверяем номер телефона
      if (!phone || !phone.startsWith('+7')) {
        throw new Error('Номер должен быть в формате +7XXXXXXXXXX');
      }

      // 2. Сохраняем данные в хранилище/БД
      // ... ваш код для сохранения ...

      // 3. Отправляем SMS с кодом подтверждения
      const verificationCode = Math.floor(100000 + Math.random() * 900000);
      
      const result = await sendSms({
        toNumber: phone,
        message: `Код подтверждения для БРЭК Boxing Club: ${verificationCode}. Действителен 10 минут.`,
      });

      if (result.success) {
        setMessage(`✅ SMS отправлена на ${phone}. Проверьте телефон!`);
        
        // 4. Сохраняем код для проверки
        sessionStorage.setItem('verificationCode', String(verificationCode));
        sessionStorage.setItem('verificationPhone', phone);
      } else {
        throw new Error('Ошибка при отправке SMS');
      }

      // Очищаем форму
      setPhone('');
      setName('');
      setEmail('');
    } catch (error) {
      setMessage(`❌ Ошибка: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Регистрация</h2>

      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('✅') ? 'bg-green-100' : 'bg-red-100'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Имя</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Иван Иванов"
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ivan@example.com"
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Телефон</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+79999999999"
            required
            className="w-full px-3 py-2 border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Формат: +7XXXXXXXXXX</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white rounded font-medium disabled:bg-gray-400"
        >
          {loading ? 'Отправляем...' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
}

/**
 * Альтернатива: Отправка SMS при подтверждении заявки
 */
export async function notifyApplicantBySms(
  phoneNumber: string,
  applicantName: string,
  eventName: string
) {
  const message = `Привет, ${applicantName}! Ваша заявка на событие "${eventName}" принята. Спасибо за регистрацию в БРЭК Boxing Club!`;

  return sendSms({
    toNumber: phoneNumber,
    message,
  });
}

/**
 * Альтернатива: SMS с информацией о составе ринга
 */
export async function notifyFighterAboutPairingBySms(
  phoneNumber: string,
  fighterName: string,
  opponentName: string,
  ringNumber: number,
  eventDate: string
) {
  const message = `${fighterName}, вы будете боксировать против ${opponentName} на ринге #${ringNumber}. Дата: ${eventDate}. Удачи! 🥊`;

  return sendSms({
    toNumber: phoneNumber,
    message,
  });
}
