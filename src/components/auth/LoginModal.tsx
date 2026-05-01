"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Phone, Lock, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useAuthStore } from "@/store/auth-store";
import {
  extractNationalDigits,
  formatPhoneMaskFromNationalDigits,
  normalizeRuPhone,
  isCompleteRuPhone,
} from "@/lib/phone-mask";

type LoginModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  onRequestRegister?: () => void;
};

type Step = "phone" | "password";

/**
 * Модальное окно входа пользователя.
 * Шаги:
 * 1. Ввод телефона
 * 2. Ввод пароля
 */
export function LoginModal({
  open,
  onOpenChange,
  onSuccess,
  onRequestRegister,
}: LoginModalProps) {
  const [step, setStep] = React.useState<Step>("phone");
  const [phoneNational, setPhoneNational] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const login = useAuthStore((s) => s.login);

  // Сброс состояния при открытии
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      setStep("phone");
      setPhoneNational("");
      setPassword("");
      setBusy(false);
      setError(null);
    }
    wasOpenRef.current = open;
  }, [open]);

  // Закрытие модалки
  function handleClose() {
    onOpenChange(false);
  }

  // Шаг 1: Ввод телефона -> переход к паролю
  function handlePhoneSubmit() {
    setError(null);

    if (!isCompleteRuPhone(phoneNational)) {
      setError("Введите корректный номер телефона");
      return;
    }

    const normalizedPhone = normalizeRuPhone(phoneNational);
    if (!normalizedPhone) {
      setError("Неверный формат номера");
      return;
    }

    setStep("password");
  }

  // Шаг 2: Вход с паролем
  function handleLogin() {
    setError(null);

    if (password.length < 6) {
      setError("Введите пароль");
      return;
    }

    const normalizedPhone = normalizeRuPhone(phoneNational);
    if (!normalizedPhone) {
      setError("Ошибка входа. Попробуйте снова.");
      return;
    }

    setBusy(true);
    login(normalizedPhone, password)
      .then((result) => {
        if (result.ok) {
          toast({
            title: "Вход выполнен!",
            description: "Добро пожаловать обратно.",
            variant: "success",
          });
          handleClose();
          onSuccess?.();
        } else {
          if (result.error === "user_not_found") {
            setError("Пользователь с таким номером не найден. Зарегистрируйтесь.");
          } else if (result.error === "invalid_password") {
            setError("Неверный пароль. Попробуйте снова.");
          } else {
            setError("Ошибка входа. Попробуйте снова.");
          }
        }
      })
      .finally(() => {
        setBusy(false);
      });
  }

  // Обработка нажатия Enter
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      if (step === "phone") {
        handlePhoneSubmit();
      } else {
        handleLogin();
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Вход
          </DialogTitle>
          <DialogDescription>
            Войдите, чтобы участвовать в открытых рингах.
          </DialogDescription>
        </DialogHeader>

        {/* Индикатор шагов */}
        <div className="flex items-center justify-center gap-4 px-2">
          <StepIndicator
            step={1}
            currentStep={step}
            label="Телефон"
            icon={<Phone className="h-4 w-4" />}
          />
          <div className="flex-1 mx-2 h-px bg-border" />
          <StepIndicator
            step={2}
            currentStep={step}
            label="Пароль"
            icon={<Lock className="h-4 w-4" />}
          />
        </div>

        {/* Ошибка */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Шаг 1: Ввод телефона */}
        {step === "phone" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground/80 leading-relaxed">
              Введите номер телефона, который вы использовали при регистрации.
            </p>

            <div className="space-y-2">
              <Label htmlFor="login-phone">Номер телефона</Label>
              <Input
                id="login-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="+7 (9__) ___-__-__"
                value={formatPhoneMaskFromNationalDigits(phoneNational)}
                onChange={(e) => {
                  setPhoneNational(extractNationalDigits(e.target.value));
                  setError(null);
                }}
                disabled={busy}
                onKeyDown={handleKeyDown}
                className="font-mono text-base tracking-wide"
                autoFocus
              />
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handlePhoneSubmit}
              disabled={busy || !isCompleteRuPhone(phoneNational)}
            >
              {busy ? "Проверка..." : "Продолжить"}
            </Button>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground/80">Нет аккаунта?</span>
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto"
                onClick={() => {
                  handleClose();
                  onRequestRegister?.();
                }}
              >
                Зарегистрироваться
              </Button>
            </div>
          </div>
        )}

        {/* Шаг 2: Ввод пароля */}
        {step === "password" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground/70" />
              <p className="text-sm text-muted-foreground/80 leading-relaxed">
                Вход для номера{" "}
                <span className="font-mono font-medium text-foreground/80">
                  {formatPhoneMaskFromNationalDigits(phoneNational)}
                </span>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Пароль</Label>
              <Input
                id="login-password"
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                onKeyDown={handleKeyDown}
                disabled={busy}
                autoFocus
              />
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handleLogin}
              disabled={busy || password.length < 6}
            >
              {busy ? "Вход..." : "Войти"}
            </Button>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground/80">Не помните пароль?</span>
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto"
                onClick={() => setStep("phone")}
              >
                Назад
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Компонент индикатора шагов
function StepIndicator({
  step,
  currentStep,
  label,
  icon,
}: {
  step: number;
  currentStep: Step;
  label: string;
  icon: React.ReactNode;
}) {
  const stepMap: Record<Step, number> = {
    phone: 1,
    password: 2,
  };
  const currentStepNum = stepMap[currentStep];
  const isActive = step === currentStepNum;
  const isCompleted = step < currentStepNum;

  return (
    <div className="flex items-center gap-1">
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
          isActive
            ? "bg-accent text-accent-foreground"
            : isCompleted
              ? "bg-green-500 text-white"
              : "bg-muted text-muted-foreground"
        }`}
      >
        {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : icon}
      </div>
      <span
        className={`text-xs ${
          isActive ? "font-semibold text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  );
}