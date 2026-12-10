import type { LanguageCode } from "@/types/project";

// wav2vec2 CTC models for character-level forced alignment (the WhisperX
// method), exported to ONNX by others and fetched from Hugging Face at a
// pinned revision. Both are Apache-2.0. Only the model comes over the
// network; the song stays on the device.

export type AlignLanguage = "ko" | "ja";

export interface AlignModelInfo {
  language: AlignLanguage;
  label: string;
  /** Hugging Face repository and the commit it is pinned to. */
  repo: string;
  revision: string;
  /** Path of the ONNX file and of the {token: id} vocabulary in the repository. */
  file: string;
  vocab: string;
  /** Vocabulary token the model emits for "nothing new here" (CTC blank). */
  blankToken: string;
  /** Download size in MB, for the button. */
  sizeMb: number;
  /** Half-precision weights run on the GPU (WebGPU): sharper than int8, larger download. */
  gpuFile?: string;
  gpuSizeMb?: number;
  license: string;
  source: string;
}

export const ALIGN_MODELS: Record<AlignLanguage, AlignModelInfo> = {
  ko: {
    language: "ko",
    label: "한국어",
    repo: "XDcobra/wav2vec2-large-xlsr-53-korean-ONNX",
    revision: "a6162331bac7e12c609ffe34c0a641b3efa6df62",
    file: "onnx/model_int8.onnx",
    vocab: "vocab.json",
    blankToken: "[PAD]",
    sizeMb: 356,
    gpuFile: "onnx/model_fp16.onnx",
    gpuSizeMb: 634,
    license: "Apache-2.0",
    source: "kresnik/wav2vec2-large-xlsr-korean",
  },
  ja: {
    language: "ja",
    label: "일본어",
    repo: "diarizeapp/wav2vec2-aligner-ja",
    revision: "8e3d8307813e9ff0a36dfa42d65f187d138a23ba",
    file: "wav2vec2_aligner_int8.onnx",
    vocab: "vocab.json",
    blankToken: "<unk>",
    sizeMb: 132,
    license: "Apache-2.0",
    source: "reazon-research/japanese-wav2vec2-base-rs35kh",
  },
};

/** Download address of a file in a model's repository, at the pinned revision. */
export const alignModelUrl = (m: AlignModelInfo, path: string): string =>
  `https://huggingface.co/${m.repo}/resolve/${m.revision}/${path}`;

/** The alignment model for the lyrics' language, or null when there is none (English and others). */
export function alignModelFor(language: LanguageCode): AlignModelInfo | null {
  if (language === "ko-KR") return ALIGN_MODELS.ko;
  if (language === "ja-JP") return ALIGN_MODELS.ja;
  return null;
}

/** int8 on the CPU (WebAssembly), or half precision on the GPU (WebGPU). */
export type AlignPrecision = "int8" | "fp16";
