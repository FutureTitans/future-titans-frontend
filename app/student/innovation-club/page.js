// Innovation Club entry — flipped to IC 5.0 (the new 3-club experience under /v5).
// The legacy V7 landing lives in git history; its subpages remain reachable directly.
import { redirect } from 'next/navigation';

export default function ICHome() {
  redirect('/student/innovation-club/v5');
}
