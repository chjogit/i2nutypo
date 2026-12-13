import { useEffect, useRef, useState } from "react";
import { GIF_FPS, GIF_SIZES, gifSize, type GifFps, type GifSize } from "@/lib/export/gif";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { FEATURES_NOW } from "@/lib/mode/mode";
import {
  buildSubtitleFile,
  countSubtitleCues,
  SUBTITLE_FORMATS,
  SUBTITLE_MIME,
  type SubtitleFormat,
  type SubtitleRows,
} from "@/lib/export/subtitle-formats";
import {
  canExportVideo,
  exportVideo,
  isVideoKind,
  outputSize,
  VIDEO_QUALITIES,
  type EncodeLevel,
  type ExportKind,
  type VideoFps,
  type VideoQuality,
} from "@/lib/export/video-export";
import type { SequenceFormat } from "@/lib/export/image-formats";
import { Tip } from "@/components/ui/tip";
import { ProgressTrack } from "@/components/ui/progress-track";
import { toast } from "@/components/ui/toast";
import { ProjectFile } from "./project-file";
import { TimeField } from "./time-field";
import { RangeBar } from "./range-bar";
import { usePlaybackStore } from "@/store/playback-store";
import { useProjectStore } from "@/store/project-store";
import { ThumbnailBox } from "./thumbnail-box";
import { RightsNote } from "@/components/ui/rights-note";
import { detectSections } from "@/lib/structure/sections";
import { pickHighlight, SHORT_LENGTHS, type Highlight } from "@/lib/shorts/highlight";

type VideoState =
  | { kind: "idle" }
  | { kind: "running"; progress: number; startedAt: number; stage: string | null }
  | { kind: "done"; url: string; fileName: string; sizeMb: number; note: string }
  /** Written straight into a file the user picked; nothing left to save. */
  | { kind: "saved"; fileName: string; note: string }
  | { kind: "error"; message: string };

/** Base name for saved files: the cover title, else the song's file name. */
function baseName(): string {
  const { style, audio } = useProjectStore.getState();
  const fromAudio = audio.kind === "upload" ? audio.fileName.replace(/\.[^.]+$/, "") : "";
  const name = (style.coverTitle || fromAudio || "kinetic-typo").trim();
  return name.replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) || "kinetic-typo";
}

interface SaveFilePickerWindow {
  showSaveFilePicker?: (o: {
    suggestedName: string;
    types: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<{ name: string; createWritable: () => Promise<FileSystemWritableFileStream> }>;
}

/** Chrome and Edge can write a file while it is being made (File System Access). */
const canSaveWhileEncoding = (): boolean =>
  typeof window !== "undefined" && typeof (window as SaveFilePickerWindow).showSaveFilePicker === "function";

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const formatTime = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

const KINDS: Array<{ value: ExportKind; label: string; hint: string }> = [
  { value: "video", label: "영상", hint: "보이는 그대로 MP4 영상으로 저장합니다." },
  {
    value: "green",
    label: "그린백",
    hint: "가사, 가사 앞 일러스트, 자막만 초록 바탕에 그립니다. 다른 편집기에서 크로마키로 합성하세요.",
  },
  {
    value: "black",
    label: "블랙백",
    hint: "가사, 가사 앞 일러스트, 자막만 검은 바탕에 그립니다. 스크린(밝게) 합성용입니다.",
  },
  {
    value: "png",
    label: "투명 이미지",
    hint: "가사, 가사 앞 일러스트, 자막을 투명 배경 연속 이미지(PNG·TGA·SGI)로 ZIP에 담습니다.",
  },
  {
    value: "mov",
    label: "MOV ProRes",
    hint: "가사, 가사 앞 일러스트, 자막을 투명 배경 MOV(ProRes 4444 XQ, 알파 포함)로 저장합니다. 프리미어·파이널 컷·다빈치에 바로 올려 합성하세요.",
  },
  {
    value: "layers",
    label: "앞·뒤 레이어",
    hint: "가사 뒤(배경·뒤 일러스트·효과)와 가사 앞(가사·앞 일러스트·자막)을 back/, front/ 폴더의 연속 이미지로 나눠 ZIP에 담습니다.",
  },
];

const LEVELS: Array<{ value: EncodeLevel; label: string }> = [
  { value: "standard", label: "표준" },
  { value: "high", label: "높음" },
  { value: "best", label: "최고" },
];

const SEQUENCES: Array<{ value: SequenceFormat; label: string; hint: string }> = [
  { value: "png", label: "PNG", hint: "어디서나 열리는 기본 형식, 파일이 가장 작음" },
  { value: "tga", label: "TGA", hint: "Targa 32비트(RLE), 애프터 이펙트·게임 엔진용" },
  { value: "sgi", label: "SGI", hint: "SGI RGBA(RLE), 3D·합성 툴용" },
];

const ROW_LABELS: Array<{ key: keyof SubtitleRows; label: string }> = [
  { key: "main", label: "원문" },
  { key: "pron", label: "발음" },
  { key: "trans", label: "뜻" },
];

/**
 * Saves the finished video (rendered and encoded in this browser) and the
 * synced lyrics as subtitle files. Nothing leaves the device.
 */
export function ExportPanel() {
  const lineCount = useProjectStore((s) => s.lines.length);
  const lines = useProjectStore((s) => s.lines);
  const aspectRatio = useProjectStore((s) => s.style.aspectRatio);
  const introGateSec = useProjectStore((s) => s.sync.introGateSec);
  const hasAudio = useProjectStore((s) => s.audio.kind === "upload");
  const duration = useProjectStore((s) => s.duration);
  const beats = useProjectStore((s) => s.beats);
  const sectionKinds = useProjectStore((s) => s.style.sectionKinds);
  const setStyle = useProjectStore((s) => s.setStyle);

  const [quality, setQuality] = useState<VideoQuality>(1080);
  const [fps, setFps] = useState<VideoFps>(30);
  const [gifShort, setGifShort] = useState<GifSize>(480);
  const [gifFps, setGifFps] = useState<GifFps>(15);
  const [kind, setKind] = useState<ExportKind>("video");
  const [level, setLevel] = useState<EncodeLevel>("high");
  const [withAudio, setWithAudio] = useState(true);
  const [sequence, setSequence] = useState<SequenceFormat>("png");
  /** Part of the song to save; null is the whole song. */
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);
  /** Shorts: render as 9:16 whatever the project's shape, fade the song at the cut, and why the part was picked. */
  const [vertical, setVertical] = useState(false);
  const [fadeEdges, setFadeEdges] = useState(true);
  const [picked, setPicked] = useState<{ length: number; reason: Highlight["reason"] } | null>(null);
  const [video, setVideo] = useState<VideoState>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const [supported, setSupported] = useState(true);
  const [streamable, setStreamable] = useState(false);
  /** Write the video into a file as it is made, instead of holding it in memory first. */
  const [saveWhile, setSaveWhile] = useState(true);

  const [format, setFormat] = useState<SubtitleFormat>("srt");
  const [rows, setRows] = useState<SubtitleRows>({ main: true, pron: true, trans: true });

  // Checked after mount so the first paint matches the server HTML
  useEffect(() => {
    setSupported(canExportVideo());
    setStreamable(canSaveWhileEncoding());
  }, []);

  // Stop a running export and free a finished file when the panel goes away
  const doneUrl = video.kind === "done" ? video.url : null;
  useEffect(
    () => () => {
      if (doneUrl) URL.revokeObjectURL(doneUrl);
    },
    [doneUrl],
  );
  useEffect(() => () => abortRef.current?.abort(), []);

  const startVideo = async () => {
    usePlaybackStore.getState().pause();
    // Asked first, while the click still counts as the user's: where the MP4 goes
    let saveTo: FileSystemWritableFileStream | undefined;
    let savedName = "";
    if (isVideoKind(kind) && streamable && saveWhile) {
      const suffix = kind === "video" ? "" : `-${kind}`;
      try {
        const handle = await (window as SaveFilePickerWindow).showSaveFilePicker!({
          suggestedName: `${baseName()}${suffix}.mp4`,
          types: [{ description: "MP4 영상", accept: { "video/mp4": [".mp4"] } }],
        });
        saveTo = await handle.createWritable();
        savedName = handle.name;
      } catch (e) {
        // Closing the dialog cancels; any other failure falls back to saving at the end
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    const controller = new AbortController();
    abortRef.current = controller;
    usePlaybackStore.getState().setExporting(true);
    const startedAt = performance.now();
    let stage: string | null = null;
    let progress = 0;
    setVideo({ kind: "running", progress, startedAt, stage });
    try {
      const result = await exportVideo(useProjectStore.getState(), {
        kind,
        quality,
        fps: kind === "gif" ? gifFps : fps,
        gifSize: gifShort,
        level,
        withAudio,
        range: range ?? undefined,
        aspect: vertical ? "9:16" : undefined,
        audioFade: range && fadeEdges ? { in: 0.4, out: 1.2 } : undefined,
        signal: controller.signal,
        sequence,
        saveTo,
        onProgress: (p) => {
          progress = p;
          setVideo({ kind: "running", progress, startedAt, stage });
        },
        onStage: (s) => {
          stage = s;
          setVideo({ kind: "running", progress, startedAt, stage });
        },
      });
      const suffix =
        kind === "video" || kind === "gif"
          ? ""
          : kind === "mov"
            ? "-prores4444xq"
            : `-${kind === "png" ? "alpha" : kind}${sequence === "png" ? "" : `-${sequence}`}`;
      const fileName = `${baseName()}${suffix}.${result.extension}`;
      if (!result.blob) {
        setVideo({
          kind: "saved",
          fileName: savedName || fileName,
          note: `${result.width}×${result.height} MP4`,
        });
        toast(`${savedName || fileName}에 영상을 저장했습니다.`);
        return;
      }
      setVideo({
        kind: "done",
        url: URL.createObjectURL(result.blob),
        fileName,
        sizeMb: result.blob.size / 1_000_000,
        note:
          result.extension === "zip"
            ? `${result.width}×${result.height} ${sequence.toUpperCase()} ${result.frames}장 ZIP`
            : result.extension === "mov"
              ? `${result.width}×${result.height} ProRes 4444 XQ (알파) MOV`
              : result.extension === "gif"
                ? `${result.width}×${result.height} GIF ${result.frames}장 (소리 없음)`
                : result.extension === "mp4"
                  ? `${result.width}×${result.height} MP4`
                  : `${result.width}×${result.height} WebM (이 브라우저는 MP4 인코딩을 지원하지 않아 WebM으로 저장)`,
      });
      toast(`${kind === "gif" ? "GIF를" : "영상을"} 다 만들었습니다. 내보내기 칸에서 저장하세요.`);
    } catch (e) {
      await saveTo?.abort().catch(() => undefined);
      if (controller.signal.aborted) setVideo({ kind: "idle" });
      else {
        setVideo({ kind: "error", message: e instanceof Error ? e.message : String(e) });
        toast("영상을 만들지 못했습니다. 내보내기 칸에서 이유를 확인하세요.", { tone: "error" });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      usePlaybackStore.getState().setExporting(false);
    }
  };

  const saveSubtitles = () => {
    const project = useProjectStore.getState();
    const text = buildSubtitleFile(project.lines, {
      format,
      rows,
      introGateSec: project.sync.introGateSec,
      subtitles: project.subtitles,
      mainFont: project.style.lyricFont || project.style.mainFont,
      aspectRatio: project.style.aspectRatio,
      title: project.style.coverTitle,
    });
    // BOM keeps Korean and Japanese readable in Windows players and editors
    saveBlob(
      new Blob(["﻿", text], { type: `${SUBTITLE_MIME[format]};charset=utf-8` }),
      `${baseName()}.${format}`,
    );
  };

  const shape = vertical ? "9:16" : aspectRatio;
  const size = kind === "gif" ? gifSize(shape, gifShort) : outputSize(shape, quality);
  /** "영상" covers MP4 and GIF; the file type is picked under it. */
  const kindChip = (k: ExportKind) => k === kind || (k === "video" && kind === "gif");

  /** Picks the chorus (or busiest lyrics) for a short of `length` seconds, vertical. */
  const pickShort = (length: number) => {
    const sections = detectSections(
      lines.map((l) => ({
        startTime: l.startTime,
        endTime: l.endTime,
        overlap: l.overlap,
        text: l.cleanText,
      })),
      sectionKinds,
    );
    const h = pickHighlight(
      {
        lineStarts: lines.filter((l) => !l.overlap).map((l) => l.startTime),
        sections,
        duration,
        beats: beats?.times,
      },
      length,
    );
    setRange({ start: h.start, end: h.end });
    setPicked({ length, reason: h.reason });
    setVertical(true);
  };
  const cueCount = countSubtitleCues(lines, rows, introGateSec);
  const running = video.kind === "running";
  const elapsed = running ? (performance.now() - video.startedAt) / 1000 : 0;
  const remaining =
    running && video.progress > 0.02 ? (elapsed / video.progress) * (1 - video.progress) : null;

  const chip = (active: boolean) =>
    `px-2 py-1 ${active ? "bg-zinc-100 font-semibold text-zinc-950" : "text-zinc-400 hover:text-zinc-100"} disabled:opacity-50`;

  return (
    <section aria-label="내보내기" className="space-y-4 px-4 py-4">
      <h2 className="text-sm font-bold text-zinc-200">내보내기</h2>
      <RightsNote what="음원·가사·소재" />

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-zinc-200">완성 영상</h3>
        <div
          role="radiogroup"
          aria-label="저장 방식"
          className="grid grid-cols-3 overflow-hidden rounded-md border border-zinc-800 text-xs sm:grid-cols-6"
        >
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              role="radio"
              aria-checked={kindChip(k.value)}
              disabled={running}
              onClick={() => setKind(k.value === "video" && kind === "gif" ? "gif" : k.value)}
              className={chip(kindChip(k.value))}
            >
              {k.label}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
          {kind === "gif" ? "GIF" : KINDS.find((k) => k.value === kind)?.label} 저장
          <Tip>
            {kind === "gif"
              ? "보이는 그대로 소리 없이 반복되는 GIF로 저장합니다. 메신저·게시판에 올리기 좋고, 색은 프레임마다 256색으로 줄어듭니다. 파일이 금방 커지니 일부 구간(10초 안팎)을 권장합니다."
              : KINDS.find((k) => k.value === kind)?.hint}
          </Tip>
        </p>
        {(kind === "video" || kind === "gif") && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-zinc-400">파일 형식</span>
            <div role="radiogroup" aria-label="파일 형식" className="flex rounded-md border border-zinc-800">
              {(
                [
                  ["video", "MP4"],
                  ["gif", "GIF"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  disabled={running}
                  onClick={() => setKind(k)}
                  className={chip(kind === k)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {(kind === "png" || kind === "layers") && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-zinc-400">이미지 형식</span>
            <div className="flex rounded-md border border-zinc-800">
              {SEQUENCES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  title={s.hint}
                  disabled={running}
                  onClick={() => setSequence(s.value)}
                  className={chip(s.value === sequence)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-400">해상도</span>
          {kind === "gif" ? (
            <>
              <div className="flex rounded-md border border-zinc-800">
                {GIF_SIZES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={running}
                    onClick={() => setGifShort(q)}
                    className={chip(q === gifShort)}
                  >
                    {q}p
                  </button>
                ))}
              </div>
              <span className="ml-2 text-zinc-400">프레임</span>
              <div className="flex rounded-md border border-zinc-800">
                {GIF_FPS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    disabled={running}
                    onClick={() => setGifFps(f)}
                    className={chip(f === gifFps)}
                  >
                    {f}fps
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex rounded-md border border-zinc-800">
                {VIDEO_QUALITIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={running}
                    onClick={() => setQuality(q)}
                    className={chip(q === quality)}
                  >
                    {q === 2160 ? "4K" : `${q}p`}
                  </button>
                ))}
              </div>
              <span className="ml-2 text-zinc-400">프레임</span>
              <div className="flex rounded-md border border-zinc-800">
                {([24, 30, 60] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    disabled={running}
                    onClick={() => setFps(f)}
                    className={chip(f === fps)}
                  >
                    {f}fps
                  </button>
                ))}
              </div>
            </>
          )}
          {isVideoKind(kind) && (
            <>
              <span className="ml-2 text-zinc-400">화질</span>
              <div className="flex rounded-md border border-zinc-800">
                {LEVELS.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    disabled={running}
                    onClick={() => setLevel(l.value)}
                    className={chip(l.value === level)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="space-y-1.5 border-t border-zinc-800 pt-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-zinc-400">
              숏폼 하이라이트
              <Tip label="숏폼">
                쇼츠·릴스·틱톡용으로 곡의 하이라이트만 세로 영상으로 만듭니다. 가사에서 찾은 첫 후렴(없으면
                가사가 가장 촘촘한 부분)을 길이에 맞춰 고르고, 시작은 박자에 맞춥니다. 고른 뒤 아래
                시작·끝으로 옮길 수 있어요.
              </Tip>
            </span>
            <div className="flex rounded-md border border-zinc-800">
              {SHORT_LENGTHS.map((len) => (
                <button
                  key={len}
                  type="button"
                  disabled={running || duration <= 0}
                  onClick={() => pickShort(len)}
                  className={chip(picked?.length === len && range !== null && vertical)}
                >
                  {len}초
                </button>
              ))}
            </div>
            <label className="flex items-center gap-1.5 text-zinc-200">
              <input
                type="checkbox"
                checked={vertical}
                disabled={running}
                onChange={(e) => setVertical(e.target.checked)}
                className="accent-tide-500"
              />
              세로 9:16로 저장
            </label>
          </div>
          {picked && range && (
            <p className="text-zinc-400">
              {picked.reason === "chorus"
                ? "첫 후렴에서 골랐어요."
                : picked.reason === "dense"
                  ? "후렴을 못 찾아 가사가 가장 촘촘한 부분을 골랐어요."
                  : "곡 처음부터 잘랐어요."}
            </p>
          )}
          {vertical && aspectRatio !== "9:16" && (
            <p className="flex flex-wrap items-center gap-2 text-zinc-400">
              가사와 테마가 세로 화면에 맞춰 다시 배치됩니다.
              <button
                type="button"
                disabled={running}
                onClick={() => setStyle({ aspectRatio: "9:16" })}
                className="rounded-sm border border-zinc-700 px-2 py-0.5 text-zinc-200 hover:border-tide-500"
              >
                미리보기도 9:16로 보기
              </button>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-200">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={range !== null}
              disabled={running}
              onChange={(e) => {
                setRange(e.target.checked ? { start: 0, end: duration } : null);
                setPicked(null);
              }}
              className="accent-tide-500"
            />
            일부 구간만
          </label>
          {isVideoKind(kind) && (
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={withAudio}
                disabled={running || !hasAudio}
                onChange={(e) => setWithAudio(e.target.checked)}
                className="accent-tide-500"
              />
              음원 넣기
            </label>
          )}
          {isVideoKind(kind) && range && (
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={fadeEdges}
                disabled={running || !hasAudio || !withAudio}
                onChange={(e) => setFadeEdges(e.target.checked)}
                className="accent-tide-500"
              />
              소리 페이드
            </label>
          )}
          <span className="text-zinc-400">
            {size.width}×{size.height} · {formatTime(range ? Math.max(0, range.end - range.start) : duration)}
          </span>
        </div>
        {range && (
          <div className="grid gap-1.5 rounded-md border border-zinc-800 p-2 sm:grid-cols-2">
            <TimeField
              label="시작"
              value={range.start}
              onCommit={(v) => setRange({ start: Math.min(v, range.end - 0.5), end: range.end })}
            />
            <TimeField
              label="끝"
              value={range.end}
              onCommit={(v) => setRange({ start: range.start, end: Math.max(v, range.start + 0.5) })}
            />
            <div className="sm:col-span-2">
              <RangeBar
                start={range.start}
                end={range.end}
                duration={duration}
                marks={lines.map((l) => l.startTime)}
                disabled={running}
                onChange={(start, end) => setRange({ start, end })}
              />
            </div>
          </div>
        )}
        {!isVideoKind(kind) && (
          <p className="flex items-center gap-1.5 text-xs text-amber-400/90">
            {kind === "gif"
              ? "GIF는 파일이 금방 커집니다"
              : kind === "mov"
                ? "ProRes는 파일이 크고 오래 걸립니다"
                : "연속 이미지는 파일이 큽니다"}
            <Tip>
              {kind === "gif"
                ? `1초에 ${gifFps}장씩 쌓이고 소리는 들어가지 않습니다. 긴 곡은 위 "일부 구간만"으로 10초 안팎을 고르거나 360p·10fps를 쓰세요.`
                : kind === "mov"
                  ? "ProRes 4444 XQ는 브라우저 안에서 FFmpeg(WebAssembly)로 만듭니다. 처음 한 번 인코더(약 32MB)를 내려받고, 영상 인코딩보다 몇 배 느립니다. 영상과 프레임은 이 컴퓨터 밖으로 나가지 않습니다. 긴 곡은 일부 구간만 저장하거나 24fps를 쓰세요."
                  : `1초에 ${fps}장씩 쌓입니다. 긴 곡은 일부 구간만 저장하거나 24fps를 쓰세요. TGA·SGI는 PNG보다 몇 배 큽니다.`}
            </Tip>
          </p>
        )}

        {isVideoKind(kind) && streamable && !running && (
          <label className="flex items-center gap-1.5 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={saveWhile}
              onChange={(e) => setSaveWhile(e.target.checked)}
              className="accent-tide-500"
            />
            저장할 곳을 먼저 고르고 만들면서 바로 저장
            <Tip label="바로 저장">
              영상을 다 만든 뒤 한꺼번에 저장하지 않고, 만드는 동안 고른 파일에 조금씩 씁니다. 긴 곡이나
              1440p·4K도 메모리가 모자라 멈추지 않습니다. 끄면 다 만든 뒤 저장 버튼이 나옵니다.
            </Tip>
          </label>
        )}
        {isVideoKind(kind) && quality >= 1440 && (
          <p className="text-xs text-zinc-400">1440p·4K는 1080p보다 2~4배 오래 걸립니다.</p>
        )}
        {!supported ? (
          <p className="text-xs text-amber-400">
            이 브라우저는 영상 인코딩(WebCodecs)을 지원하지 않습니다. 최신 Chrome이나 Edge에서 열어 주세요.
          </p>
        ) : running ? (
          <div className="space-y-1.5">
            {/* Before the first frame (encoder loading, file picked) the length is unknown */}
            <ProgressTrack value={video.progress > 0 ? video.progress : null} label="영상 만드는 진행률" />
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                {video.stage ?? `만드는 중 ${Math.round(video.progress * 100)}%`}
                {remaining !== null && ` · 남은 시간 약 ${formatTime(remaining)}`}
              </span>
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="rounded-md border border-zinc-700 px-2 py-1 text-zinc-300 hover:border-red-500 hover:text-red-300"
              >
                취소
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              이 탭을 열어 둔 채 기다려 주세요. 다른 탭으로 가면 느려질 수 있습니다.
            </p>
          </div>
        ) : (
          <GlassButton
            material="tinted"
            size="md"
            pull={false}
            disabled={lineCount === 0}
            onClick={() => void startVideo()}
            className={`w-full !rounded-xl text-sm font-medium ${lineCount === 0 ? "bg-zinc-800 text-zinc-500" : "bg-tide-600 text-zinc-950"}`}
          >
            {lineCount === 0
              ? "가사를 넣으면 영상을 만들 수 있어요"
              : kind === "gif"
                ? "GIF 만들기"
                : isVideoKind(kind)
                  ? `MP4 ${KINDS.find((k) => k.value === kind)?.label} 만들기`
                  : `${KINDS.find((k) => k.value === kind)?.label} ZIP 만들기`}
          </GlassButton>
        )}
        {isVideoKind(kind) && !hasAudio && lineCount > 0 && (
          <p className="text-xs text-zinc-400">음원이 없으면 소리 없는 영상이 만들어집니다.</p>
        )}
        {video.kind === "done" && (
          <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 px-3 py-2 text-xs">
            <span className="min-w-0 truncate text-zinc-300" title={video.fileName}>
              {video.note} · {video.sizeMb.toFixed(1)}MB
            </span>
            <a
              href={video.url}
              download={video.fileName}
              className="shrink-0 rounded-md bg-tide-600 px-2.5 py-1 font-medium text-zinc-950 hover:bg-tide-500"
            >
              저장
            </a>
          </div>
        )}
        {video.kind === "saved" && (
          <p className="rounded-md border border-zinc-800 px-3 py-2 text-xs text-zinc-300">
            {video.note} · <span className="text-zinc-100">{video.fileName}</span>에 저장했습니다.
          </p>
        )}
        {video.kind === "error" && (
          <p className="text-xs text-red-400">영상을 만들지 못했습니다: {video.message}</p>
        )}
      </div>

      <ThumbnailBox baseName={baseName} />

      {FEATURES_NOW.subtitleFiles && (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-zinc-200">자막 파일</h3>
          <div
            role="radiogroup"
            aria-label="자막 형식"
            className="grid grid-cols-4 rounded-md border border-zinc-800 text-xs"
          >
            {SUBTITLE_FORMATS.map((f) => (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={f.value === format}
                title={f.hint}
                onClick={() => setFormat(f.value)}
                className={chip(f.value === format)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-400">{SUBTITLE_FORMATS.find((f) => f.value === format)?.hint}</p>
          <div className="flex items-center gap-4 text-xs text-zinc-200">
            <span className="text-zinc-400">담을 줄</span>
            {ROW_LABELS.map(({ key, label }) => (
              <label key={key} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={rows[key]}
                  onChange={(e) => setRows({ ...rows, [key]: e.target.checked })}
                  className="accent-tide-500"
                />
                {label}
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={cueCount === 0}
            onClick={saveSubtitles}
            className="w-full rounded-md border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-tide-500 hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cueCount === 0 ? "저장할 자막이 없어요" : `${format.toUpperCase()} 자막 저장 (${cueCount}줄)`}
          </button>
        </div>
      )}

      <ProjectFile />
    </section>
  );
}
