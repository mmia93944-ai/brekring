import { Hero } from "@/components/sections/Hero";
import { OpenRingsSection } from "@/components/sections/OpenRingsSection";

/**
 * Главная: единственная публичная точка входа — hero + все открытые ринги.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <OpenRingsSection showViewAll={false} id="open-rings" />
    </>
  );
}
