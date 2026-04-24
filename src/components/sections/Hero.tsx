"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + i * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  }),
};

/**
 * Главный экран: тёмный градиент, водяные знаки эмблемы, эмблема, типографика
 * «БРЭКринг — Открытые ринги».
 */
export function Hero() {
  return (
    <section className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-4 py-14 sm:py-20">
      {/* База: почти #050A18 + холодный циановый ореол */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_18%,rgba(0,229,255,0.12),transparent_55%),radial-gradient(ellipse_55%_45%_at_50%_100%,rgba(5,10,24,0.9),transparent_65%),linear-gradient(168deg,#050a18_0%,#070f1c_42%,#02050c_100%)]"
      />

      {/* Чистый фон */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />

      {/* Тонкая сетка / шум — лёгкая глубина */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
        {/* Эмблема: целиком, без обрезки, по центру */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="relative w-full max-w-[min(96vw,680px)]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[min(110vw,640px)] w-[min(110vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.18)_0%,transparent_62%)] blur-3xl"
          />
          <div className="relative mx-auto w-full max-w-[min(92vw,560px)] sm:max-w-[520px] md:max-w-[560px] lg:max-w-[600px]">
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={siteConfig.emblemPath}
                alt="Эмблема БРЭКринг"
                fill
                priority
                unoptimized
                className="object-contain object-center p-3 drop-shadow-[0_0_40px_rgba(0,229,255,0.22)] sm:p-4 md:p-5 bg-gradient-to-br from-slate-900 to-slate-950"
                sizes="(max-width: 768px) 92vw, 600px"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-10 max-w-3xl text-center sm:mt-12"
        >
          <h1 className="font-display text-balance text-4xl font-bold leading-[1.1] tracking-tight text-white drop-shadow-sm sm:text-5xl md:text-6xl">
            <span className="bg-gradient-to-r from-white via-[#e2eaf2] to-[#9fb0c4] bg-clip-text font-bold text-transparent">
              БРЭКринг
            </span>
            <span className="mt-2 block font-display text-3xl font-bold sm:text-4xl md:text-[2.75rem]">
              <span className="bg-gradient-to-r from-[#66f7ff] via-[#00e5ff] to-[#00b8d4] bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(0,229,255,0.35)]">
                Открытые ринги
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-[#9fb3c9]/90 sm:text-lg">
            Сайт для записи на открытые ринги в Москве. Выберите дату и подайте заявку
            на странице события.
          </p>
        </motion.div>

        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-9"
        >
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 gap-2 rounded-xl border-cyan-400/40 bg-cyan-500/10 px-8 text-base font-semibold text-cyan-50 shadow-[0_0_36px_-10px_rgba(0,229,255,0.45)] hover:border-cyan-300/55 hover:bg-cyan-500/[0.2] hover:text-cyan-50"
          >
            <Link href="/#open-rings">
              К открытым рингам
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
