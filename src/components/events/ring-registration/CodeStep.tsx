"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CodeStepProps = {
  code: string;
  onCodeChange: (code: string) => void;
  onConfirm: () => void;
  onResend: () => void;
  /** Оставшиеся секунды до возможности повторной отправки */
  secondsUntilResend: number;
  disabled?: boolean;
};

/**
 * Шаг 2: ввод кода из SMS / письма, повторная отправка после таймера.
 * Секунды обновляет родитель (например, раз в секунду по таймеру).
 */
export function CodeStep({
  code,
  onCodeChange,
  onConfirm,
  onResend,
  secondsUntilResend,
  disabled,
}: CodeStepProps) {
  const canResend = secondsUntilResend <= 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Введите 6 цифр из SMS или письма.
      </p>

      <div className="space-y-2">
        <Label htmlFor="reg-code">Код из SMS / Email (6 цифр)</Label>
        <Input
          id="reg-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="______"
          maxLength={6}
          value={code}
          onChange={(e) =>
            onCodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          disabled={disabled}
          className="text-center font-mono text-2xl tracking-[0.35em]"
        />
      </div>

      <Button
        type="button"
        className="w-full"
        size="lg"
        onClick={onConfirm}
        disabled={disabled}
      >
        Подтвердить код
      </Button>

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {canResend ? (
            <>Можно отправить код повторно.</>
          ) : (
            <>
              Повторная отправка через{" "}
              <span className="font-mono font-semibold text-gold">
                {secondsUntilResend}
              </span>{" "}
              сек.
            </>
          )}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={!canResend || disabled}
          onClick={onResend}
        >
          Отправить код снова
        </Button>
      </div>
    </div>
  );
}
