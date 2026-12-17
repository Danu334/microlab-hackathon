import { getStore } from '@/lib/registration/server-store';
import { handleRegister } from '@/lib/registration/http';

export async function POST(req: Request) {
  return handleRegister(req, await getStore());
}
