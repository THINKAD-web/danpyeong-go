"use client";

import { useState } from "react";

export default function CopyPhones({ phones }: { phones: string[] }) {
  const [msg, setMsg] = useState("");
  if (!phones.length) return null;
  return (
    <button
      type="button"
      className="min-h-[44px] rounded-xl border border-ink/20 bg-white px-4 text-sm font-bold hover:bg-ink/5"
      onClick={() => navigator.clipboard.writeText(phones.join("\n")).then(() => setMsg("복사했어요"), () => setMsg("복사하지 못했어요"))}
    >
      <span role="status">{msg || `아직 안 보낸 ${phones.length}명 번호 복사`}</span>
    </button>
  );
}
