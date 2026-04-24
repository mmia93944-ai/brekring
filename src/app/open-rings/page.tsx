import { OpenRingsSection } from "@/components/sections/OpenRingsSection";

export const metadata = {
  title: "Все открытые ринги",
};

/**
 * Полный календарь открытых рингов — регистрация на странице каждого события.
 */
export default function OpenRingsPage() {
  return <OpenRingsSection showViewAll={false} />;
}
