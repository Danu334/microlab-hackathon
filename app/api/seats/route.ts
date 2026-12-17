import { getStore } from '@/lib/registration/server-store';
import { handleSeats } from '@/lib/registration/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handleSeats(await getStore());
}
