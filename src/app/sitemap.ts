import type { MetadataRoute } from "next";
import { allPracticeParams, getUnitItems, SUBJECT_SLUG, subjectFromSlug } from "@/lib/practice-bank";
import { ESCAPE_GAMES, isOpen } from "@/lib/escape/games";
import { REVIEW_GRADES } from "@/lib/review-records";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/daily", "/practice", "/review", "/print", "/escape", "/play", "/demo", "/pricing", "/terms", "/privacy", "/refund"];

// 방탈출 새 편이 공개되면 목록에 들어가도록 다시 만든다
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  // 문항이 없는 단원은 404 이므로 뺀다
  const units = allPracticeParams().filter((p) => {
    const subject = subjectFromSlug(p.subject);
    const [term, order] = p.unit.split("-").map(Number);
    return subject && getUnitItems(subject, Number(p.grade), term, order).length > 0;
  });
  const games = ESCAPE_GAMES.filter((g) => isOpen(g)).map((g) => `/escape/${g.id}`);
  const reviews = Object.values(SUBJECT_SLUG).flatMap((s) => REVIEW_GRADES.map((g) => `/review/${s}/${g}`));
  return [...PAGES, ...reviews, ...games, ...units.map((p) => `/practice/${p.subject}/${p.grade}/${p.unit}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
