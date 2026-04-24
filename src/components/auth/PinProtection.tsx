"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";

interface PinProtectionProps {
  sessionKey: string;
  pin: string;
  children: React.ReactNode;
}

export function PinProtection({ sessionKey, pin, children }: PinProtectionProps) {
  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!pin) {
      setUnlocked(true);
      return;
    }
    if (sessionStorage.getItem(sessionKey) === "1") {
      setUnlocked(true);
    }
  }, [sessionKey, pin]);

  function tryUnlock() {
    if (pinInput === pin) {
      sessionStorage.setItem(sessionKey, "1");
      setUnlocked(true);
      toast({ title: "Доступ открыт" });
    } else {
      toast({ title: "Неверный PIN", variant: "destructive" });
      setPinInput("");
    }
  }

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-6 border rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Вход в админ-раздел</h1>
        <div className="space-y-4">
          <div>
            <Label htmlFor="pin">PIN-код</Label>
            <Input
              id="pin"
              type="password"
              placeholder="Введите PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
              autoFocus
            />
          </div>
          <Button onClick={tryUnlock} className="w-full">
            Открыть доступ
          </Button>
        </div>
      </div>
    </div>
  );
}
