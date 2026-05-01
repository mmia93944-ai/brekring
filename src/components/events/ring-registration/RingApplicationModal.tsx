"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import {
  issueVerificationCode,
  verifyCode,
} from "@/store/verification-codes";
import {
  isCompleteRuPhone,
  normalizeRuPhone,
} from "@/lib/phone-mask";
import { isValidEmail, isValidVerificationCode } from "@/lib/validators";
import type { ContactChannel } from "@/types";
import { useAuth } from "@/store/auth-store";
import { ContactStep } from "./ContactStep";
import { CodeStep } from "./CodeStep";
import { RingApplicationForm } from "./RingApplicationForm";

type RingApplicationModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  eventTitle: string;
  eventDateLabel: string;
};

type Step = "contact" | "code" | "form";

/**
 * Регистрация только на текущее событие (eventId): каждый ринг — новый код и новая анкета.
 * Коды в демо генерируются локально; в продакшене — запрос к API.
 */
export function RingApplicationModal({
  open,
  onOpenChange,
  eventId,
  eventTitle,
  eventDateLabel,
}: RingApplicationModalProps) {
  const { isAuthenticated, user } = useAuth();
  const [step, setStep] = React.useState<Step>("contact");
  const [channel, setChannel] = React.useState<ContactChannel>("phone");
  const [phoneNational, setPhoneNational] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [busy, setBusy] = React.useState(false);

  // Если пользователь авторизован, сразу переходим к форме (пропускаем подтверждение телефона)
  React.useEffect(() => {
    if (open && isAuthenticated && user) {
      setStep("form");
    }
  }, [open, isAuthenticated, user]);

  /**
   * Сброс только при открытии (false → true), иначе setState в цикле с Dialog
   * не вызывается на каждом рендере при open === true.
   */
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      if (isAuthenticated && user) {
        setStep("form");
      } else {
        setStep("contact");
      }
      setChannel("phone");
      setPhoneNational("");
      setEmail("");
      setCode("");
      setSecondsLeft(0);
      setBusy(false);
    }
    wasOpenRef.current = open;
  }, [open, isAuthenticated, user]);

  /**
   * Таймер только пока модалка открыта и показан шаг кода — иначе тикает в фоне
   * и лишний раз перерисовывает страницу события.
   */
  React.useEffect(() => {
    if (!open || step !== "code" || secondsLeft <= 0) return;
    const t = window.setTimeout(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [open, step, secondsLeft]);

  function getContactValue(): { channel: ContactChannel; value: string } | null {
    if (channel === "phone") {
      const n = normalizeRuPhone(phoneNational);
      return n ? { channel: "phone", value: n } : null;
    }
    return { channel: "email", value: email.trim().toLowerCase() };
  }

  function handleRequestCode() {
    setBusy(true);
    try {
      if (channel === "phone") {
        if (!isCompleteRuPhone(phoneNational)) {
          toast({
            title: "Телефон",
            description: "Введите мобильный номер в формате +7 (9__) ___-__-__",
            variant: "destructive",
          });
          return;
        }
        const n = normalizeRuPhone(phoneNational);
        if (!n) return;
        const res = issueVerificationCode(eventId, "phone", n);
        if (!res.ok) {
          setSecondsLeft(res.waitSeconds);
          toast({
            title: "Подождите",
            description: `Повторная отправка через ${res.waitSeconds} сек.`,
            variant: "destructive",
          });
          return;
        }
        setSecondsLeft(res.cooldownSeconds);
        setStep("code");
        setCode("");
        toast({
          title: "Код отправлен",
          description: `Демо-режим: код ${res.demoCode}. В продакшене код придёт в SMS.`,
          variant: "success",
        });
        return;
      }

      const em = email.trim().toLowerCase();
      if (!isValidEmail(em)) {
        toast({
          title: "Email",
          description: "Укажите корректный адрес электронной почты.",
          variant: "destructive",
        });
        return;
      }
      const res = issueVerificationCode(eventId, "email", em);
      if (!res.ok) {
        setSecondsLeft(res.waitSeconds);
        toast({
          title: "Подождите",
          description: `Повторная отправка через ${res.waitSeconds} сек.`,
          variant: "destructive",
        });
        return;
      }
      setSecondsLeft(res.cooldownSeconds);
      setStep("code");
      setCode("");
      toast({
        title: "Код отправлен",
        description: `Демо-режим: код ${res.demoCode}. В продакшене проверьте почту.`,
        variant: "success",
      });
    } finally {
      setBusy(false);
    }
  }

  function handleConfirmCode() {
    const c = getContactValue();
    if (!c) {
      toast({
        title: "Контакт",
        description: "Проверьте введённые данные.",
        variant: "destructive",
      });
      return;
    }
    if (!isValidVerificationCode(code)) {
      toast({
        title: "Код",
        description: "Введите 6 цифр из SMS или письма.",
        variant: "destructive",
      });
      return;
    }
    const ok = verifyCode(eventId, c.channel, c.value, code);
    if (!ok) {
      toast({
        title: "Неверный код",
        description: "Проверьте SMS или email и попробуйте снова.",
        variant: "destructive",
      });
      return;
    }
    setStep("form");
    toast({
      title: "Код подтверждён",
      description: "Заполните анкету участника.",
    });
  }

  function handleResend() {
    handleRequestCode();
  }

  const contact = getContactValue();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Заявка на открытый ринг</DialogTitle>
          <DialogDescription>
            {eventTitle} — {eventDateLabel}
          </DialogDescription>
        </DialogHeader>

        {step === "contact" && (
          <ContactStep
            channel={channel}
            onChannelChange={setChannel}
            phoneNational={phoneNational}
            onPhoneNationalChange={setPhoneNational}
            email={email}
            onEmailChange={setEmail}
            onRequestCode={handleRequestCode}
            disabled={busy}
          />
        )}

        {step === "code" && (
          <CodeStep
            code={code}
            onCodeChange={setCode}
            onConfirm={handleConfirmCode}
            onResend={handleResend}
            secondsUntilResend={secondsLeft}
            disabled={busy}
          />
        )}

        {step === "form" && (
          <RingApplicationForm
            eventId={eventId}
            contactChannel={isAuthenticated && user ? "phone" : contact?.channel || "phone"}
            contact={isAuthenticated && user ? user.phone : contact?.value || ""}
            onCompleted={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
