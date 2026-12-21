import { redirect } from "next/navigation";

/** Penyusunan jadwal otomatis tidak tersedia; asesmen kini berakhir di laporan pengenalan diri. */
export default function JadwalPage() {
  redirect("/laporan");
}
