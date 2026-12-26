/** 그림 파일을 휴대폰 공유 창으로 보내고, 공유 창이 없으면 내려받는다. 서버로 올리지 않는다 */
export async function shareImage(file: File, text: string): Promise<"shared" | "saved" | "cancelled"> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // 공유가 막힌 브라우저에서는 아래에서 내려받는다
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "saved";
}
