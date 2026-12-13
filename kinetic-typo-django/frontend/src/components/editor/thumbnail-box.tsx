import { useEffect, useRef, useState } from "react";
import { renderStillFrame } from "@/lib/export/video-export";
import {
  THUMB_TEXTS,
  drawThumbText,
  encodeThumb,
  pickThumbTime,
  thumbCredit,
  type ThumbText,
} from "@/lib/export/thumbnail";
import { usePlaybackStore } from "@/store/playback-store";
import { useProjectStore } from "@/store/project-store";
import { Tip } from "@/components/ui/tip";
import { SEGMENTS, segmentClass } from "./readability-controls";

type When = "auto" | "playhead";

const WHEN: readonly { id: When; label: string }[] = [
  { id: "auto", label: "자동으로 고르기" },
  { id: "playhead", label: "재생 위치" },
];

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${(sec % 60).toFixed(1).padStart(4, "0")}`;

/** A still of the video with the title on it, for the upload page. */
export function ThumbnailBox({ baseName }: { baseName: () => string }) {
  const [when, setWhen] = useState<When>("auto");
  const [text, setText] = useState<ThumbText>("big");
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [made, setMade] = useState<{ url: string; blob: Blob; at: number; w: number; h: number } | null>(
    null,
  );
  const abortRef = useRef<AbortController | null>(null);

  // Let go of the last picture and stop a render in progress when the box goes away
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => () => (made ? URL.revokeObjectURL(made.url) : undefined), [made]);

  const make = async () => {
    setBusy(true);
    setError(null);
    abortRef.current?.abort();
    const abort = new AbortController();
    abortRef.current = abort;
    let canvas: HTMLCanvasElement | null = null;
    try {
      const project = useProjectStore.getState();
      const at =
        when === "auto"
          ? pickThumbTime(project.lines, project.duration)
          : usePlaybackStore.getState().currentTime;
      canvas = await renderStillFrame(project, { time: at, quality: 720, signal: abort.signal });
      if (abort.signal.aborted) return;
      drawThumbText(canvas, project.style, {
        title: project.style.coverTitle,
        credit: thumbCredit(project.style),
        layout: text,
      });
      const blob = await encodeThumb(canvas, format);
      setMade({ url: URL.createObjectURL(blob), blob, at, w: canvas.width, h: canvas.height });
    } catch (e) {
      if (!abort.signal.aborted) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (canvas) canvas.width = 0;
      setBusy(false);
    }
  };

  const save = () => {
    if (!made) return;
    const a = document.createElement("a");
    a.href = made.url;
    a.download = `${baseName()}-thumbnail.${made.blob.type === "image/png" ? "png" : "jpg"}`;
    a.click();
  };

  return (
    <div className="space-y-2">
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-zinc-200">
        썸네일
        <Tip>
          영상의 한 장면을 내보내기와 똑같이 그려 썸네일로 만듭니다. &quot;자동으로 고르기&quot;는 줄 끝에 `
          !`를 붙인 줄, 없으면 강조 표시한 단어가 있는 줄, 그것도 없으면 곡의 3분의 1 뒤 첫 줄에서 가사가 다
          보이는 순간을 고릅니다. 제목은 &quot;곡 제목&quot;, 작은 줄은 역할별 크레딧의 노래(보컬) 이름이나 한
          줄 크레딧을 씁니다. 16:9는 1280×720으로 나오고, JPG는 유튜브 한도(2MB) 안으로 맞춥니다.
        </Tip>
      </h3>
      <div className={`${SEGMENTS} grid-cols-2 text-xs`} role="radiogroup" aria-label="썸네일 장면">
        {WHEN.map((w) => (
          <button
            key={w.id}
            type="button"
            role="radio"
            aria-checked={when === w.id}
            onClick={() => setWhen(w.id)}
            className={segmentClass(when === w.id)}
          >
            {w.label}
          </button>
        ))}
      </div>
      <div className={`${SEGMENTS} grid-cols-3 text-xs`} role="radiogroup" aria-label="썸네일 글자">
        {THUMB_TEXTS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={text === t.id}
            onClick={() => setText(t.id)}
            className={segmentClass(text === t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className={`${SEGMENTS} grid-cols-2 text-xs`} role="radiogroup" aria-label="썸네일 파일 형식">
        {(["jpg", "png"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={format === f}
            onClick={() => setFormat(f)}
            className={segmentClass(format === f)}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => void make()}
        disabled={busy}
        className="w-full rounded-md border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-tide-500 hover:text-zinc-100 disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? "그리는 중…" : made ? "다시 만들기" : "썸네일 만들기"}
      </button>
      {made && (
        <figure className="space-y-1.5">
          <img src={made.url} alt="만든 썸네일" className="w-full rounded-md border border-zinc-800" />
          <figcaption className="flex items-center justify-between text-xs text-zinc-400">
            <span>
              {fmt(made.at)} 장면 · {made.w}×{made.h} · {(made.blob.size / 1024).toFixed(0)}KB
            </span>
            <button type="button" onClick={save} className="text-tide-400 hover:underline">
              저장
            </button>
          </figcaption>
        </figure>
      )}
      {error && <p className="text-xs text-red-400">썸네일을 만들지 못했습니다: {error}</p>}
    </div>
  );
}
