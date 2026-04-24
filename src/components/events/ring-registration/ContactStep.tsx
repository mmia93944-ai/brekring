"use client";

import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  extractNationalDigits,
  formatPhoneMaskFromNationalDigits,
} from "@/lib/phone-mask";
import type { ContactChannel } from "@/types";

type ContactStepProps = {
  channel: ContactChannel;
  onChannelChange: (c: ContactChannel) => void;
  /** 10 национальных цифр, с 9 */
  phoneNational: string;
  onPhoneNationalChange: (national: string) => void;
  email: string;
  onEmailChange: (email: string) => void;
  onRequestCode: () => void;
  disabled?: boolean;
};

/**
 * Шаг 1: выбор телефона или email и ввод контакта.
 */
export function ContactStep({
  channel,
  onChannelChange,
  phoneNational,
  onPhoneNationalChange,
  email,
  onEmailChange,
  onRequestCode,
  disabled,
}: ContactStepProps) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Выберите способ: мы отправим код для подтверждения заявки.
      </p>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-primary/30 p-1">
        <button
          type="button"
          onClick={() => onChannelChange("phone")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition",
            channel === "phone"
              ? "bg-accent text-accent-foreground shadow"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Phone className="h-4 w-4" />
          Телефон
        </button>
        <button
          type="button"
          onClick={() => onChannelChange("email")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition",
            channel === "email"
              ? "bg-accent text-accent-foreground shadow"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Mail className="h-4 w-4" />
          Email
        </button>
      </div>

      {channel === "phone" ? (
        <div className="space-y-2">
          <Label htmlFor="reg-phone-step">Номер телефона</Label>
          <Input
            id="reg-phone-step"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="+7 (9__) ___-__-__"
            value={formatPhoneMaskFromNationalDigits(phoneNational)}
            onChange={(e) => {
              onPhoneNationalChange(extractNationalDigits(e.target.value));
            }}
            disabled={disabled}
            className="font-mono text-base tracking-wide"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="reg-email-step">Email</Label>
          <Input
            id="reg-email-step"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            disabled={disabled}
          />
        </div>
      )}

      <Button
        type="button"
        className="w-full"
        size="lg"
        onClick={onRequestCode}
        disabled={disabled}
      >
        Получить код
      </Button>
    </div>
  );
}
