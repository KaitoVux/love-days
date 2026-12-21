import { LoveDaysShell } from "@/components/LoveDays";
import { getSongs } from "@love-days/utils";

export default async function Home() {
  // Fetch songs at build time (static export)
  const songs = await getSongs();

  return <LoveDaysShell songs={songs} />;
}
