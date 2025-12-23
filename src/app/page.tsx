import { db } from '@/lib/db';
import ClientHome from '@/components/ClientHome';

export default function Home() {
  const menuItems = db.getMenu();
  return <ClientHome menuItems={menuItems} />;
}
