"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { openRingEvents } from "@/data/events";
import { EventCard } from "@/components/events/EventCard";
import { Button } from "@/components/ui/button";
import { RegistrationModal, LoginModal } from "@/components/auth";

type OpenRingsSectionProps = {
  limit?: number;
  showViewAll?: boolean;
  id?: string;
};

/**
 * Лента открытых рингов — единственный тип событий на сайте.
 */
export function OpenRingsSection({
  limit,
  showViewAll = true,
  id = "open-rings",
}: OpenRingsSectionProps) {
  const events = limit ? openRingEvents.slice(0, limit) : openRingEvents;
  const [showRegistration, setShowRegistration] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  function handleRequestAuth(type: "login" | "register") {
    if (type === "register") {
      setShowRegistration(true);
    } else {
      setShowLogin(true);
    }
  }

  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-white/[0.06] bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(0,229,255,0.06),transparent_55%)] px-4 py-16 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="bg-gradient-to-r from-[#66f7ff] via-[#00e5ff] to-[#00b8d4] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(0,229,255,0.2)]">
                Открытые ринги
              </span>
            </h2>
          </div>
          {showViewAll && limit ? (
            <Button
              asChild
              variant="outline"
              className="gap-2 self-start border-cyan-500/30 text-cyan-100 hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-50"
            >
              <Link href="/#open-rings">
                Все даты
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
          {events.map((event, i) => (
            <EventCard key={event.id} event={event} index={i} onRequestAuth={handleRequestAuth} />
          ))}
        </div>
      </div>

      {showRegistration ? (
        <RegistrationModal
          open
          onOpenChange={setShowRegistration}
        />
      ) : null}

      {showLogin ? (
        <LoginModal
          open
          onOpenChange={setShowLogin}
          onRequestRegister={() => {
            setShowLogin(false);
            setShowRegistration(true);
          }}
        />
      ) : null}
    </section>
  );
}
