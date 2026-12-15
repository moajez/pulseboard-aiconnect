import { listAllItems } from '@/lib/roadmapData';
import { PulseBoardApp } from '@/components/PulseBoardApp';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const initialItems = listAllItems();
  return <PulseBoardApp initialItems={initialItems} />;
}
