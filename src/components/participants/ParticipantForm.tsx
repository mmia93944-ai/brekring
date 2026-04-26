import React, { useState } from 'react';
import { Participant } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ParticipantFormProps {
  initialData?: Participant;
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
}

export function ParticipantForm({
  initialData,
  onSubmit,
  isLoading = false,
}: ParticipantFormProps) {
  const [formData, setFormData] = useState({
    full_name: initialData?.full_name || '',
    age: initialData?.age || 16,
    weight_kg: initialData?.weight_kg || 60,
    fights_count: initialData?.fights_count || 0,
    club_name: initialData?.club_name || '',
  });

  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'full_name' || name === 'club_name' ? value : Number(value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Валидация
    if (!formData.full_name.trim()) {
      setError('Введите имя участника');
      return;
    }

    if (formData.age < 9 || formData.age > 50) {
      setError('Возраст должен быть от 9 до 50 лет');
      return;
    }

    if (formData.weight_kg < 20 || formData.weight_kg > 150) {
      setError('Вес должен быть от 20 до 150 кг');
      return;
    }

    if (!formData.club_name.trim()) {
      setError('Введите название клуба');
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err: any) {
      setError(err.message || 'Ошибка при сохранении');
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-100 rounded">
            {error}
          </div>
        )}

        <div>
          <Label htmlFor="full_name">Имя участника</Label>
          <Input
            id="full_name"
            name="full_name"
            type="text"
            value={formData.full_name}
            onChange={handleChange}
            placeholder="ФИО"
            disabled={isLoading}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="age">Возраст</Label>
            <Input
              id="age"
              name="age"
              type="number"
              min="9"
              max="50"
              value={formData.age}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="weight_kg">Вес (кг)</Label>
            <Input
              id="weight_kg"
              name="weight_kg"
              type="number"
              min="20"
              max="150"
              step="0.5"
              value={formData.weight_kg}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="club_name">Клуб</Label>
            <Input
              id="club_name"
              name="club_name"
              type="text"
              value={formData.club_name}
              onChange={handleChange}
              placeholder="Название клуба"
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="fights_count">Количество боёв</Label>
            <Input
              id="fights_count"
              name="fights_count"
              type="number"
              min="0"
              value={formData.fights_count}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isLoading ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </form>
    </Card>
  );
}
