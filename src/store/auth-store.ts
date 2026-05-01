"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User, UserSession } from "@/types/auth";

/**
 * Простое хранилище кодов подтверждения для регистрации пользователей.
 * В демо-режиме коды генерируются локально; в продакшене — через SMS API.
 */
type VerificationEntry = {
  code: string;
  expiresAt: number;
  resendAvailableAt: number;
};

const verificationStore = new Map<string, VerificationEntry>();

const RESEND_MS = 60_000; // 1 минута между повторными отправками
const TTL_MS = 10 * 60_000; // 10 минут жизнь кода

function makeVerificationKey(phone: string): string {
  return `phone:${phone.trim()}`;
}

export function issuePhoneVerificationCode(phone: string): {
  ok: true;
  cooldownSeconds: number;
  demoCode: string;
} {
  const key = makeVerificationKey(phone);
  const now = Date.now();
  const prev = verificationStore.get(key);

  if (prev && now < prev.resendAvailableAt) {
    return {
      ok: false,
      error: "cooldown",
      waitSeconds: Math.ceil((prev.resendAvailableAt - now) / 1000),
    } as any;
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  verificationStore.set(key, {
    code,
    expiresAt: now + TTL_MS,
    resendAvailableAt: now + RESEND_MS,
  });

  return { ok: true, cooldownSeconds: 60, demoCode: code };
}

export function verifyPhoneCode(phone: string, inputCode: string): boolean {
  const key = makeVerificationKey(phone);
  const entry = verificationStore.get(key);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    verificationStore.delete(key);
    return false;
  }
  const ok = entry.code === inputCode.trim();
  if (ok) verificationStore.delete(key);
  return ok;
}

export function clearPhoneVerification(phone: string) {
  verificationStore.delete(makeVerificationKey(phone));
}

/**
 * Хранилище пользователей (в демо-режиме — в localStorage).
 * В продакшене все операции с паролями должны быть на бэкенде.
 */
function hashPassword(password: string): string {
  // Простой хеш для демо (в продакшене использовать bcrypt/argon2 на бэкенде)
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `demo_${Math.abs(hash).toString(16)}`;
}

type AuthState = {
  users: User[];
  session: UserSession | null;
  isLoading: boolean;

  // Actions
  register: (phone: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (phone: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  checkSession: () => boolean;
  getUser: () => User | null;
  isPhoneRegistered: (phone: string) => boolean;
};

function generateId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function generateToken(): string {
  return `tok_${Date.now()}_${Math.random().toString(36).slice(2, 16)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      session: null,
      isLoading: false,

      register: async (phone: string, password: string) => {
        const state = get();

        // Проверка: телефон уже зарегистрирован
        if (state.users.some((u) => u.phone === phone)) {
          return { ok: false, error: "phone_exists" };
        }

        // Проверка длины пароля
        if (password.length < 6) {
          return { ok: false, error: "password_short" };
        }

        const newUser: User = {
          id: generateId(),
          phone,
          passwordHash: hashPassword(password),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [...state.users, newUser],
        }));

        // Автоматический вход после регистрации
        const token = generateToken();
        const session: UserSession = {
          userId: newUser.id,
          phone: newUser.phone,
          token,
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 дней
        };

        set({ session });

        return { ok: true };
      },

      login: async (phone: string, password: string) => {
        const state = get();
        const user = state.users.find((u) => u.phone === phone);

        if (!user) {
          return { ok: false, error: "user_not_found" };
        }

        if (user.passwordHash !== hashPassword(password)) {
          return { ok: false, error: "invalid_password" };
        }

        // Обновляем lastLoginAt
        set((state) => ({
          users: state.users.map((u) =>
            u.id === user.id ? { ...u, lastLoginAt: new Date().toISOString() } : u
          ),
        }));

        const token = generateToken();
        const session: UserSession = {
          userId: user.id,
          phone: user.phone,
          token,
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 дней
        };

        set({ session });

        return { ok: true };
      },

      logout: () => {
        set({ session: null });
      },

      checkSession: () => {
        const state = get();
        if (!state.session) return false;
        if (Date.now() > state.session.expiresAt) {
          set({ session: null });
          return false;
        }
        return true;
      },

      getUser: () => {
        const state = get();
        if (!state.session) return null;
        return state.users.find((u) => u.id === state.session!.userId) || null;
      },

      isPhoneRegistered: (phone: string) => {
        const state = get();
        return state.users.some((u) => u.phone === phone);
      },
    }),
    {
      name: "brek-auth-storage-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        users: s.users,
        session: s.session,
      }),
    }
  )
);

// Хуки для удобства
export const useAuth = () => {
  const session = useAuthStore((s) => s.session);
  const user = useAuthStore((s) => s.getUser());
  const isAuthenticated = useAuthStore((s) => s.checkSession());
  const logout = useAuthStore((s) => s.logout);

  return {
    session,
    user,
    isAuthenticated,
    logout,
  };
};
