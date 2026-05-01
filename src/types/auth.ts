/**
 * Типы для системы аутентификации пользователей
 */

/** Пользователь (зарегистрированный боец) */
export type User = {
  id: string;
  phone: string; // Нормализованный номер +7XXXXXXXXXX
  passwordHash: string; // В демо-режиме храним хеш, в продакшене - только на бэкенде
  createdAt: string;
  lastLoginAt?: string;
};

/** Сессия пользователя */
export type UserSession = {
  userId: string;
  phone: string;
  token: string;
  expiresAt: number;
};

/** Статусы процесса регистрации */
export type RegistrationStep = "phone" | "code" | "password";

/** Результат отправки кода */
export type SendCodeResult =
  | { ok: true; cooldownSeconds: number; demoCode: string }
  | { ok: false; error: "cooldown" | "phone_exists"; waitSeconds?: number; message?: string };