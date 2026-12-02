import { renderWebinarMarkdown } from "@/content/webinar";

export const revalidate = 60;

export function GET() {
  return new Response(renderWebinarMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=60",
    },
  });
}
