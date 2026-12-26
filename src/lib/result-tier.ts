// 결과 화면 일러스트 — 젠스파크 생성(2026-12-23). 점수대별로 다른 그림과 응원 문구를 보여 준다.
export function resultTier(score: number) {
  if (score === 100) return { img: "/images/result/perfect.jpg", alt: "트로피와 축하 꽃가루 일러스트", title: "만점이에요! 🏆", msg: "모두 맞혔어요. 더 어려운 난이도나 다른 단원에 도전해 보세요." };
  if (score >= 70) return { img: "/images/result/good.jpg", alt: "엄지를 든 연필과 별 메달 일러스트", title: "아주 잘했어요! ⭐", msg: "조금만 더 하면 만점이에요. 틀린 문제의 해설을 읽고 다시 풀어 보세요." };
  return { img: "/images/result/retry.jpg", alt: "연필과 공책, 응원하는 일러스트", title: "좋은 연습이었어요! 🌱", msg: "틀린 문제는 실력이 자라는 자리예요. 해설을 읽고 틀린 문제만 다시 풀어 봐요." };
}
