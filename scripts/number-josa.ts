/**
 * 숫자 바로 뒤에 붙는 조사를 읽는 소리에 맞게 고친다 ("3로" → "3으로", "4/5이" → "4/5가", "5이에요" → "5예요").
 * 분수 a/b 는 "b분의 a" 로 읽으므로 분자의 끝소리를 따른다.
 */
type Sound = "모음" | "ㄹ" | "받침";
const DIGIT_SOUND: Sound[] = ["받침", "ㄹ", "모음", "받침", "모음", "모음", "받침", "ㄹ", "ㄹ", "모음"]; // 영 일 이 삼 사 오 육 칠 팔 구

const PAIRS: [withBatchim: string, withoutBatchim: string][] = [
  ["을", "를"], ["은", "는"], ["이", "가"], ["과", "와"], ["이에요", "예요"], ["이라", "라"], ["이라고", "라고"],
];
const PATTERN = /(?<![\d./,])(\d[\d,]*(?:\.\d+)?)(\/\d+)?(이에요|예요|이라고|라고|이라|라|으로|로|을|를|은|는|이|가|과|와)(?=[\s,.?!)]|$)/g;

export function fixNumberJosa(text: string): string {
  return text.replace(PATTERN, (_, n: string, den: string | undefined, josa: string) => {
    // 10·20·100 … 은 십·백·천·만으로 끝나 모두 받침이 있고, 0 은 "영"
    const sound = DIGIT_SOUND[Number(n[n.length - 1])];
    let fixed = josa;
    if (josa === "로" || josa === "으로") fixed = sound === "받침" ? "으로" : "로";
    else {
      const pair = PAIRS.find((p) => p.includes(josa));
      if (pair) fixed = sound === "모음" ? pair[1] : pair[0];
    }
    return `${n}${den ?? ""}${fixed}`;
  });
}
