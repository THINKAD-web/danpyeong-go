import type { Metadata } from "next";

/**
 * 공개 페이지의 대표 주소(canonical)와 공유 카드. 상대 경로는 layout 의 metadataBase(SITE_URL)를 기준으로 완성된다.
 * 페이지에서 openGraph·twitter 를 지정하면 루트의 opengraph-image 를 물려받지 않으므로 이미지를 함께 적는다.
 */
export function pageMeta(path: string): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  return {
    alternates: { canonical: path },
    openGraph: {
      url: path,
      type: "website",
      locale: "ko_KR",
      siteName: "단평GO",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "단평GO — 초등 단원평가, 출제부터 채점까지 한 번에" }],
    },
    twitter: { card: "summary_large_image", images: ["/twitter-image.png"] },
  };
}
