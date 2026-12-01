import { buildResumePdf } from "@/lib/resumePdf";

export const dynamic = "force-static";

export async function GET() {
  const bytes = await buildResumePdf();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="SK-Rakip-Resume.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
