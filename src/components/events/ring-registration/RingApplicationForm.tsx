"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useApplications } from "@/hooks/useApplications";
import type { ContactChannel } from "@/types";
import { parsePositiveInt } from "@/lib/validators";

type RingApplicationFormProps = {
  eventId: string;
  contactChannel: ContactChannel;
  contact: string;
  onCompleted: () => void;
};

/**
 * Анкета после подтверждения кода (только этот открытый ринг, eventId).
 */
export function RingApplicationForm({
  eventId,
  contactChannel,
  contact,
  onCompleted,
}: RingApplicationFormProps) {
  const { addApplication, isLoading, error: supabaseError } = useApplications();

  const [fullName, setFullName] = React.useState("");
  const [age, setAge] = React.useState("");
  const [weightKg, setWeightKg] = React.useState("");
  const [club, setClub] = React.useState("");
  const [trainerName, setTrainerName] = React.useState("");
  const [expYears, setExpYears] = React.useState("0");
  const [expMonths, setExpMonths] = React.useState("0");
  const [fightsTotal, setFightsTotal] = React.useState("0");
  const [winsTotal, setWinsTotal] = React.useState("0");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Show Supabase error if any
    if (supabaseError) {
      toast({
        title: "Ошибка синхронизации",
        description: supabaseError,
        variant: "destructive",
      });
    }

    const name = fullName.trim();
    if (name.length < 3) {
      toast({
        title: "Укажите ФИО",
        description: "Минимум 3 символа.",
        variant: "destructive",
      });
      return;
    }

    const ageNum = parsePositiveInt(age, 99);
    if (ageNum === null || ageNum < 5) {
      toast({
        title: "Возраст",
        description: "Укажите корректный возраст (от 5 лет).",
        variant: "destructive",
      });
      return;
    }

    const w = Number.parseFloat(weightKg.replace(",", "."));
    if (Number.isNaN(w) || w < 25 || w > 200) {
      toast({
        title: "Вес",
        description: "Укажите вес в кг (например, 75 или 75.5), от 25 до 200.",
        variant: "destructive",
      });
      return;
    }

    const clubName = club.trim();
    if (clubName.length < 2) {
      toast({
        title: "Клуб",
        description: "Укажите название клуба.",
        variant: "destructive",
      });
      return;
    }

    const ey = parsePositiveInt(expYears, 80) ?? 0;
    const em = parsePositiveInt(expMonths, 11);
    if (em === null) {
      toast({
        title: "Стаж (месяцы)",
        description: "От 0 до 11 месяцев.",
        variant: "destructive",
      });
      return;
    }

    const fights = parsePositiveInt(fightsTotal, 500) ?? 0;
    const wins = parsePositiveInt(winsTotal, 500) ?? 0;
    if (wins > fights) {
      toast({
        title: "Статистика",
        description: "Побед не может быть больше, чем боёв.",
        variant: "destructive",
      });
      return;
    }

    // Add application with Supabase sync
    await addApplication({
      eventId,
      contactChannel,
      contact,
      fullName: name,
      age: ageNum,
      club: clubName,
      trainerName: trainerName.trim() || undefined,
      experienceYears: ey,
      experienceMonths: em,
      fightsTotal: fights,
      winsTotal: wins,
      weightKg: Math.round(w * 10) / 10,
    });

    toast({
      title: "Zаявка успешно принята!",
      description: "Данные сохранены в базе.",
      variant: "success",
    });

    onCompleted();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Контакт подтверждён. Заполните анкету на этот открытый ринг.
      </p>

      <div className="space-y-2">
        <Label htmlFor="app-fio">ФИО *</Label>
        <Input
          id="app-fio"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Иванов Иван Иванович"
          autoComplete="name"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="app-age">Возраст (полных лет) *</Label>
          <Input
            id="app-age"
            type="number"
            min={5}
            max={99}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="app-weight">Вес (кг) *</Label>
          <Input
            id="app-weight"
            inputMode="decimal"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="75"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="app-club">Клуб *</Label>
        <Input
          id="app-club"
          value={club}
          onChange={(e) => setClub(e.target.value)}
          placeholder="Название клуба"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="app-trainer">Тренер (ФИО)</Label>
        <Input
          id="app-trainer"
          value={trainerName}
          onChange={(e) => setTrainerName(e.target.value)}
          placeholder="Необязательно"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="app-ey">Стаж: годы</Label>
          <Input
            id="app-ey"
            type="number"
            min={0}
            value={expYears}
            onChange={(e) => setExpYears(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="app-em">Стаж: месяцы (0–11)</Label>
          <Input
            id="app-em"
            type="number"
            min={0}
            max={11}
            value={expMonths}
            onChange={(e) => setExpMonths(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="app-fights">Количество боёв</Label>
          <Input
            id="app-fights"
            type="number"
            min={0}
            value={fightsTotal}
            onChange={(e) => setFightsTotal(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="app-wins">Побед</Label>
          <Input
            id="app-wins"
            type="number"
            min={0}
            value={winsTotal}
            onChange={(e) => setWinsTotal(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? "Отправка..." : "Подать заявку"}
      </Button>
    </form>
  );
}
