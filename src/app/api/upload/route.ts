import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.user.isBlocked)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!process.env.IMGBB_API_KEY)
    return NextResponse.json({ message: "Image uploads are not configured" }, { status: 500 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File)) return NextResponse.json({ message: "No image provided" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ message: "Only images are allowed" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ message: "Image must be under 5MB" }, { status: 400 });

  const fd = new FormData();
  fd.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, {
    method: "POST",
    body: fd,
  });
  const json = await res.json().catch(() => null);
  const url = json?.data?.display_url || json?.data?.url;
  if (!res.ok || !url) return NextResponse.json({ message: "Image upload failed" }, { status: 502 });
  return NextResponse.json({ url });
}
