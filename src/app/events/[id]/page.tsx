import { notFound } from "next/navigation";
import { getEventById } from "@/data/events";
import { EventDetail } from "@/components/events/EventDetail";

type Props = { params: { id: string } };

export function generateMetadata({ params }: Props) {
  const event = getEventById(params.id);
  if (!event) return { title: "Событие не найдено" };
  return {
    title: event.title,
    description: event.shortDescription,
  };
}

/**
 * Детальная страница открытого ринга + регистрация.
 */
export default function EventPage({ params }: Props) {
  const event = getEventById(params.id);
  if (!event) notFound();

  return <EventDetail event={event} />;
}
