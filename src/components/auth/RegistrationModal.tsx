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
import {
  issuePhoneVerificationCode,
  verifyPhoneCode,
  clearPhoneVerification,
  useAuthStore,
} from "@/store/auth-store";
import {
  extractNationalDigits,
  formatPhoneMaskFromNationalDigits,
  normalizeRuPhone,
  isCompleteRuPhone,
} from "@/lib/phone-mask";
import type { RegistrationStep } from "@/types/auth";

type RegistrationModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

type Step = RegistrationStep;

/**
 * Модальное окно регистрации пользователя.
 * Шаги:
 * 1. Ввод телефона
 * 2. Ввод кода из SMS
 * 3. Создание пароля
 */
export function RegistrationModal({
  open,
  onOpenChange,
  onSuccess,
}: RegistrationModalProps) {
  const [step, setStep] = React.useState<Step>("phone");
  const [phoneNational, setPhoneNational] = React.useState("");
  const [code, setCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [passwordConfirm, setPasswordConfirm] = React.useState("");
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [phoneVerified, setPhoneVerified] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const register = useAuthStore((s) => s.register);
  const isPhoneRegistered = useAuthStore((s) => s.isPhoneRegistered);

  // Сброс состояния при открытии
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      setStep("phone");
      setPhoneNational("");
      setCode("");
      setPassword("");
      setPasswordConfirm("");
      setSecondsLeft(0);
      setBusy(false);
      setPhoneVerified(false);
      setError(null);
    }
    wasOpenRef.current = open;
  }, [open]);

  // Таймер для повторной отправки кода
  React.useEffect(() => {
    if (!open || step !== "code" || secondsLeft <= 0) return;
    const t = window.setTimeout(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [open, step, secondsLeft]);

  // Закрытие модалки
  function handleClose() {
    if (step === "code") {
      const normalizedPhone = normalizeRuPhone(phoneNational);
      if (normalizedPhone) {
        clearPhoneVerification(normalizedPhone);
      }
    }
    onOpenChange(false);
  }

  // Шаг 1: Отправка кода на телефон
  function handleSendCode() {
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

    // Проверка: телефон уже зарегистрирован
    if (isPhoneRegistered(normalizedPhone)) {
      setError("Этот номер уже зарегистрирован. Пожалуйста, войдите.");
      return;
    }

    setBusy(true);
    try {
      const result = issuePhoneVerificationCode(normalizedPhone);

      if (!result.ok) {
        // This should not happen as issuePhoneVerificationCode returns ok: true
        // But handle it just in case
        setError("Ошибка отправки кода. Попробуйте снова.");
        return;
      }

      setSecondsLeft(result.cooldownSeconds);
      setStep("code");
      setCode("");
      toast({
        title: "Код отправлен",
        description: `Демо-код: ${result.demoCode}. В продакшене код придёт в SMS.`,
        variant: "success",
      });
    } finally {
      setBusy(false);
    }
  }

  // Шаг 2: Подтверждение кода
  function handleConfirmCode() {
    setError(null);

    const normalizedPhone = normalizeRuPhone(phoneNational);
    if (!normalizedPhone) {
      setError("Неверный формат номера");
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      setError("Введите 6-значный код");
      return;
    }

    setBusy(true);
    try {
      const isValid = verifyPhoneCode(normalizedPhone, code);

      if (!isValid) {
        setError("Неверный код подтверждения");
        return;
      }

      setPhoneVerified(true);
      setStep("password");
      toast({
        title: "Телефон подтверждён",
        description: "Теперь создайте пароль для входа.",
        variant: "success",
      });
    } finally {
      setBusy(false);
    }
  }

  // Шаг 3: Создание пароля
  function handleCreatePassword() {
    setError(null);

    if (password.length < 6) {
      setError("Пароль должен содержать минимум 6 символов");
      return;
    }

    if (password !== passwordConfirm) {
      setError("Пароли не совпадают");
      return;
    }

    const normalizedPhone = normalizeRuPhone(phoneNational);
    if (!normalizedPhone) {
      setError("Ошибка регистрации. Попробуйте снова.");
      return;
    }

    setBusy(true);
    register(normalizedPhone, password)
      .then((result) => {
        if (result.ok) {
          toast({
            title: "Регистрация успешна!",
            description: "Вы автоматически вошли в систему.",
            variant: "success",
          });
          handleClose();
          onSuccess?.();
        } else {
          if (result.error === "phone_exists") {
            setError("Этот номер уже зарегистрирован");
          } else if (result.error === "password_short") {
            setError("Пароль должен содержать минимум 6 символов");
          } else {
            setError("Ошибка регистрации. Попробуйте снова.");
          }
        }
      })
      .finally(() => {
        setBusy(false);
      });
  }

  // Повторная отправка кода
  function handleResendCode() {
    setCode("");
    handleSendCode();
  }

  // Переход к вводу пароля (если код уже подтверждён)
  function handleSkipToPassword() {
    if (phoneVerified) {
      setStep("password");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Регистрация
          </DialogTitle>
          <DialogDescription>
            Зарегистрируйтесь, чтобы участвовать в открытых рингах.
          </DialogDescription>
        </DialogHeader>

        {/* Индикатор шагов */}
        <div className="flex items-center justify-between px-2">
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
            label="Код"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <div className="flex-1 mx-2 h-px bg-border" />
          <StepIndicator
            step={3}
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
              Введите номер телефона для регистрации. На него придёт код подтверждения.
            </p>

            <div className="space-y-2">
              <Label htmlFor="reg-phone">Номер телефона</Label>
              <Input
                id="reg-phone"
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
                className="font-mono text-base tracking-wide"
              />
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handleSendCode}
              disabled={busy || !isCompleteRuPhone(phoneNational)}
            >
              {busy ? "Отправка..." : "Получить код"}
            </Button>

            <p className="text-xs text-center text-muted-foreground/70">
              Нажимая кнопку, вы соглашаетесь с условиями использования
            </p>
          </div>
        )}

        {/* Шаг 2: Ввод кода */}
        {step === "code" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground/70" />
              <p className="text-sm text-muted-foreground/80 leading-relaxed">
                Код отправлен на номер{" "}
                <span className="font-mono font-medium text-foreground/80">
                  {formatPhoneMaskFromNationalDigits(phoneNational)}
                </span>
              </p>
              {phoneVerified && (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-code">Код из SMS (6 цифр)</Label>
              <Input
                id="reg-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="______"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                }}
                disabled={busy || phoneVerified}
                className="text-center font-mono text-2xl tracking-[0.35em]"
              />
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handleConfirmCode}
              disabled={busy || phoneVerified || code.length !== 6}
            >
              {busy ? "Проверка..." : "Подтвердить код"}
            </Button>

            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground/80">
                {secondsLeft > 0 ? (
                  <>
                    Повторная отправка через{" "}
                    <span className="font-mono font-medium text-muted-foreground">
                      {secondsLeft}
                    </span>{" "}
                    сек.
                  </>
                ) : (
                  <>Можно отправить код повторно.</>
                )}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendCode}
                disabled={secondsLeft > 0 || busy}
              >
                Отправить код снова
              </Button>
            </div>
          </div>
        )}

        {/* Шаг 3: Создание пароля */}
        {step === "password" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-500">
              <CheckCircle2 className="h-5 w-5" />
              <p className="text-sm font-normal text-foreground/80">
                Телефон подтверждён: {formatPhoneMaskFromNationalDigits(phoneNational)}
              </p>
            </div>

            <p className="text-sm text-muted-foreground/80 leading-relaxed">
              Придумайте пароль для входа в аккаунт.
            </p>

            <div className="space-y-2">
              <Label htmlFor="reg-password">Пароль</Label>
              <Input
                id="reg-password"
                type="password"
                placeholder="Минимум 6 символов"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                disabled={busy}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-password-confirm">Подтвердите пароль</Label>
              <Input
                id="reg-password-confirm"
                type="password"
                placeholder="Повторите пароль"
                value={passwordConfirm}
                onChange={(e) => {
                  setPasswordConfirm(e.target.value);
                  setError(null);
                }}
                disabled={busy}
              />
              {passwordConfirm && password !== passwordConfirm && (
                <p className="text-xs text-destructive">Пароли не совпадают</p>
              )}
              {passwordConfirm && password === passwordConfirm && (
                <p className="flex items-center gap-1 text-xs text-green-500">
                  <CheckCircle2 className="h-3 w-3" />
                  Пароли совпадают
                </p>
              )}
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handleCreatePassword}
              disabled={
                busy ||
                password.length < 6 ||
                password !== passwordConfirm
              }
            >
              {busy ? "Регистрация..." : "Завершить регистрацию"}
            </Button>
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
    code: 2,
    password: 3,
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