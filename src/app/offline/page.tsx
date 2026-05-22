import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="mobile-shell flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Image src="/offline.svg" width={360} height={250} alt="Offline" priority />
      <h1 className="mt-6 text-2xl font-bold">Kamu sedang offline</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        DailyLife tetap bisa dipakai. Data baru akan disimpan di IndexedDB dan disinkronkan saat koneksi kembali.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/">Kembali ke Home</Link>
      </Button>
    </main>
  );
}
