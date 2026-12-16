import type {
  FxToggles,
  IllustrationSettings,
  LookElementState,
  LookPresetId,
  StyleSettings,
} from "@/types/project";

export interface LookPreset {
  id: LookPresetId;
  emoji: string;
  label: string;
  /** One line shown under the preset button. */
  description: string;
  /** Style fields applied when the preset is picked; the user can still change them after. */
  palette: Pick<
    StyleSettings,
    "bgColor" | "textColor" | "accentColor" | "secondaryColor" | "mainFont" | "accentFont"
  >;
}

const GOTHIC = "'Noto Sans JP', 'Noto Sans KR', sans-serif";
const HEAVY = "'Dela Gothic One', 'Black Han Sans', 'Noto Sans JP', sans-serif";
const MODERN = "'Pretendard', 'Inter', 'Noto Sans KR', 'Noto Sans JP', sans-serif";
const MINCHO = "'Shippori Mincho', 'Nanum Myeongjo', serif";

export const LOOK_PRESETS: readonly LookPreset[] = [
  {
    id: "album_jacket",
    emoji: "💿",
    label: "앨범 자켓",
    description: "커버 한 장으로: 흐린 배경, 도는 레코드, 곡 제목과 가사 칸",
    palette: {
      bgColor: "#0d0b2e",
      textColor: "#ffffff",
      accentColor: "#3d3dff",
      secondaryColor: "#a5b4fc",
      mainFont: "'Noto Sans KR', 'Noto Sans JP', sans-serif",
      accentFont: "'Noto Sans KR', 'Noto Sans JP', sans-serif",
    },
  },
  {
    id: "ballad_hud",
    emoji: "🤍",
    label: "감성 발라드 HUD",
    description: "하얗게 번진 빛, 얇은 HUD 장식, 작은 「- 가사 -」",
    palette: {
      bgColor: "#efe7f3",
      textColor: "#ffffff",
      accentColor: "#8f7fd8",
      secondaryColor: "#f4c6d7",
      mainFont: MINCHO,
      accentFont: "'JetBrains Mono', monospace",
    },
  },
  {
    id: "digital_crt",
    emoji: "🖥",
    label: "디지털 UI · CRT",
    description: "창 프레임 속 일러스트, 픽셀 격자, 타자 효과",
    palette: {
      bgColor: "#0b0614",
      textColor: "#e0fbff",
      accentColor: "#ff4fd8",
      secondaryColor: "#22d3ee",
      mainFont: GOTHIC,
      accentFont: "'JetBrains Mono', monospace",
    },
  },
  {
    id: "flat_type",
    emoji: "🅰",
    label: "플랫 대형 타이포",
    description: "줄마다 뒤집히는 단색 면, 화면을 채우는 굵은 가사, 스티커 장식",
    palette: {
      bgColor: "#ff5b3a",
      textColor: "#141414",
      accentColor: "#ffffff",
      secondaryColor: "#2f5bff",
      mainFont: HEAVY,
      accentFont: GOTHIC,
    },
  },
  {
    id: "mono_accent",
    emoji: "◼",
    label: "모노 포인트 컬러",
    description: "흑백 그림에 한 가지 색만, 굵은 색 띠와 라벨 상자 가사",
    palette: {
      bgColor: "#111111",
      textColor: "#f5f5f5",
      accentColor: "#ff3b3b",
      secondaryColor: "#ffffff",
      mainFont: HEAVY,
      accentFont: GOTHIC,
    },
  },
  {
    id: "mono_grid",
    emoji: "◧",
    label: "모던 흑백 그리드",
    description: "흰 종이에 검은 글자만, 가는 격자선과 줄 번호, 줄마다 자리를 옮기는 흑백 반전 면",
    palette: {
      bgColor: "#f4f4f1",
      textColor: "#111111",
      accentColor: "#000000",
      secondaryColor: "#8c8c88",
      mainFont: MODERN,
      accentFont: MODERN,
    },
  },
  {
    id: "corner_mincho",
    emoji: "🖋️",
    label: "가장자리 큰 명조",
    description:
      "그림은 그대로 두고, 가는 명조 큰 글씨를 두 덩이로 나눠 화면 반대쪽 모서리에 걸침. 부를 때 흐림에서 또렷해짐",
    palette: {
      bgColor: "#1b1e24",
      textColor: "#f6f3ee",
      accentColor: "#e86a5c",
      secondaryColor: "#6c7a96",
      mainFont: MINCHO,
      accentFont: MINCHO,
    },
  },
  {
    id: "giant_behind",
    emoji: "🅰️",
    label: "큰 단어 가사",
    description:
      "화면보다 큰 단어 하나가 글자씩 떨어지고, 줄 전체는 아래에 작게 칠해짐. 일러스트 칸에서 '가사 앞에 놓기'를 켜면 캐릭터가 큰 단어 앞에 섬",
    palette: {
      bgColor: "#0e1220",
      textColor: "#ffffff",
      accentColor: "#ffd36b",
      secondaryColor: "#6fa8ff",
      mainFont: MODERN,
      accentFont: MINCHO,
    },
  },
  {
    id: "char_tiles",
    emoji: "🔲",
    label: "글자 방석",
    description: "글자마다 반투명 네모 칸을 깔고, 부르는 글자부터 칸이 하나씩 놓임. 표시한 단어는 강조색 칸",
    palette: {
      bgColor: "#14161c",
      textColor: "#f4f1ea",
      accentColor: "#d9483b",
      secondaryColor: "#8a93a6",
      mainFont: MINCHO,
      accentFont: MINCHO,
    },
  },
  {
    id: "scrapbook_diary",
    emoji: "✂️",
    label: "스크랩북 다이어리",
    description:
      "흰 다이어리 종이에 테이프로 붙인 사진과 날짜 도장, 부르는 대로 써지는 손글씨, 표시한 단어엔 손으로 그린 동그라미",
    palette: {
      bgColor: "#fbfaf6",
      textColor: "#2a2b33",
      accentColor: "#e0573f",
      secondaryColor: "#f2c94c",
      mainFont: "'Nanum Pen Script', 'Klee One', 'Noto Sans KR', cursive",
      accentFont: "'Klee One', 'Nanum Pen Script', 'Noto Sans KR', cursive",
    },
  },
  {
    id: "three_line",
    emoji: "☰",
    label: "감성 3줄 가사",
    description:
      "어둡게 깐 사진 위 가운데 아래쪽에 앞 줄·지금 줄·다음 줄. 지금 줄만 굵고 밝게 부르는 대로 칠해지고 한 줄씩 올라감",
    palette: {
      bgColor: "#101114",
      textColor: "#ffffff",
      accentColor: "#9fd3ff",
      secondaryColor: "#4a5468",
      mainFont: MODERN,
      accentFont: MODERN,
    },
  },
  {
    id: "chat_room",
    emoji: "💬",
    label: "메신저 대화",
    description: "가사가 대화창 말풍선으로 쌓이고, 다음 줄은 입력창에 먼저 쳐짐",
    palette: {
      bgColor: "#dde5ec",
      textColor: "#14181d",
      accentColor: "#2f6f8f",
      secondaryColor: "#ffffff",
      mainFont: GOTHIC,
      accentFont: GOTHIC,
    },
  },
  {
    id: "social_feed",
    emoji: "📱",
    label: "SNS 피드",
    description: "사진 게시물 한 장 위에 가사, 강조 단어마다 하트가 터지고 좋아요가 오름",
    palette: {
      bgColor: "#ffffff",
      textColor: "#ffffff",
      accentColor: "#e8445a",
      secondaryColor: "#f3b562",
      mainFont: GOTHIC,
      accentFont: GOTHIC,
    },
  },
  {
    id: "desktop_screen",
    emoji: "🖥️",
    label: "데스크톱 화면",
    description: "배경화면 위로 줄마다 새 메모 창이 열리고, 부르는 대로 글자가 쳐짐",
    palette: {
      bgColor: "#1d3b53",
      textColor: "#ffffff",
      accentColor: "#e0b04a",
      secondaryColor: "#f5f1e8",
      mainFont: GOTHIC,
      accentFont: "'JetBrains Mono', monospace",
    },
  },
];

export const LOOK_PRESET_IDS: readonly LookPresetId[] = LOOK_PRESETS.map((p) => p.id);

/** The themes used most, in the order the theme list starts with. */
const FEATURED_THEMES: readonly LookPresetId[] = [
  "album_jacket",
  "digital_crt",
  "flat_type",
  "mono_grid",
  "three_line",
];

/**
 * The themes as the theme list shows them: the most used first, then the rest.
 * LOOK_PRESETS itself keeps its order, because a seed's automatic composition
 * picks from it and must keep giving the same video.
 */
export const LOOK_PRESETS_LISTED: readonly LookPreset[] = [
  ...FEATURED_THEMES.map((id) => LOOK_PRESETS.find((p) => p.id === id)).filter((p): p is LookPreset => !!p),
  ...LOOK_PRESETS.filter((p) => !FEATURED_THEMES.includes(p.id)),
];

export function isLookPresetId(value: unknown): value is LookPresetId {
  return typeof value === "string" && (LOOK_PRESET_IDS as readonly string[]).includes(value);
}

export function getLookPreset(id: LookPresetId): LookPreset {
  return LOOK_PRESETS.find((p) => p.id === id) ?? LOOK_PRESETS[0];
}

export const DEFAULT_ILLUSTRATION: IllustrationSettings = {
  motion: 0.6,
  bgLocked: false,
  bgX: 0,
  bgY: 0,
  bgZoom: 1,
  charLocked: false,
  charX: 0.24,
  charY: 1,
  characterScale: 0.8,
  charFlip: false,
  beatBounce: true,
  charShake: 0.5,
  charCues: [],
  showCharacter: true,
  avoidCharacter: true,
  noTextCells: Array<boolean>(16).fill(false),
};

/**
 * Where an element is drawn, which decides when it takes effect:
 * scene — only while its theme is the background theme;
 * lyrics — only while its theme draws the lyrics;
 * decor, overlay — whenever its theme is picked.
 */
export type ElementRole = "scene" | "decor" | "lyrics" | "overlay";

export interface LookElementDef {
  id: string;
  label: string;
  on: boolean;
  amount: number;
  role: ElementRole;
  /** A shape with a place of its own (a record, a ring, a seal): the user can move and turn it. */
  move?: boolean;
  /** One of the richer-picture extras (theme-extras.ts), listed apart in the sidebar. */
  extra?: boolean;
}

export type ThemedPresetId = Exclude<LookPresetId, "classic">;

const role =
  (r: ElementRole) =>
  (id: string, label: string, amount = 0.6, on = true): LookElementDef => ({
    id,
    label,
    on,
    amount,
    role: r,
  });
const sc = role("scene");
const dc = role("decor");
const ly = role("lyrics");
const ov = role("overlay");
/** Marks an element as movable. */
const mv = (d: LookElementDef): LookElementDef => ({ ...d, move: true });
/** Marks an element as one of the extras. */
const xt = (d: LookElementDef): LookElementDef => ({ ...d, extra: true });

/** What each theme draws, as switches with a strength the user can tune. */
export const LOOK_ELEMENTS: Record<ThemedPresetId, readonly LookElementDef[]> = {
  album_jacket: [
    sc("blurbg", "흐린 커버 배경", 0.7),
    mv(sc("vinyl", "도는 레코드", 0.4)),
    mv(sc("jacket", "정사각 커버", 0.8, false)),
    sc("pulse", "박자에 맞춰 숨쉬기", 0.6),
    dc("bands", "사선 그림자 띠", 0.6),
    dc("bokeh", "시작 전 빛망울", 0.8),
    dc("particles", "눈송이와 별", 0.6, false),
    mv(ov("title", "곡 제목", 1)),
    mv(ov("wave", "소리 선", 0.8)),
    mv(ov("progress", "재생 바", 0.8, false)),
    ov("intro", "시작 전 카운트", 0.8),
    ov("flash", "강조 단어 번쩍임", 0.6, false),
    ov("letterbox", "위아래 검은 띠", 1, false),
    ly("ghost", "부를 단어 미리 흐리게", 0.6, false),
    ly("impact", "강조 단어 튀어나오기", 0.6),
    ly("underline", "첫 단어 밑줄", 0.8, false),
    ly("next", "다음 줄 미리보기", 0.7),
    xt(dc("rays", "뒤쪽 빛줄기", 0.4)),
    xt(dc("giant", "가사 큰 글자 배경", 0.5, false)),
    xt(ov("shine", "줄 시작 광택", 0.5)),
    xt(ov("marquee", "흐르는 가사 띠", 0.6, false)),
    xt(ly("echo", "가사 잔상", 0.5, false)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
    // Added after the extras: the credit used to be drawn with the title
    mv(ov("credit", "크레딧", 1)),
  ],
  ballad_hud: [
    xt(sc("scenery", "기본 풍경 (그림 없을 때)", 0.8)),
    ov("pillarbox", "4:3 화면", 1),
    dc("bloom", "빛 번짐", 0.6),
    sc("ink", "잉크 번짐", 0.7),
    ov("hud", "HUD 장식", 0.7),
    ov("dust", "먼지 입자", 0.5),
    ov("grain", "필름 그레인", 0.5),
    xt(dc("rays", "창가 빛줄기", 0.4)),
    xt(dc("motes", "떠다니는 빛", 0.5)),
    xt(ov("shine", "부드러운 빛 스윕", 0.4, false)),
    xt(ly("echo", "위로 번지는 잔상", 0.4, false)),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
  ],
  digital_crt: [
    xt(sc("scenery", "기본 풍경 (그림 없을 때)", 0.8)),
    dc("city", "네온 픽셀 도시", 0.6),
    sc("wash", "네온 색 입히기", 0.55),
    dc("grid", "픽셀 격자", 0.6),
    ov("scanlines", "스캔라인", 0.6),
    ly("fringe", "RGB 번짐", 0.6),
    sc("jolt", "창 흔들림", 0.6),
    ov("hud", "REC · 슬라이더", 0.7),
    xt(dc("stars", "픽셀 별", 0.5)),
    xt(ov("rings", "신호 링", 0.4, false)),
    xt(ov("marquee", "흐르는 자막 띠", 0.5, false)),
    xt(ly("echo", "잔상", 0.5)),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6)),
  ],
  flat_type: [
    sc("flip", "줄마다 색 뒤집기", 1),
    mv(sc("stamp", "대형 단어 배경", 0.7)),
    dc("stripes", "사선 스트라이프", 0.6),
    dc("dots", "동그라미 스티커", 0.6),
    sc("outline", "캐릭터 흰 테두리", 0.6),
    ly("slam", "글자 쾅 등장", 0.7),
    xt(dc("giant", "거대 단어 윤곽", 0.5, false)),
    xt(dc("shapes", "도형", 0.6)),
    xt(ov("marquee", "흐르는 글자 띠", 0.7)),
    xt(ly("shadow", "블록 그림자", 0.6)),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6)),
  ],
  mono_accent: [
    xt(sc("scenery", "기본 풍경 (그림 없을 때)", 0.8)),
    sc("mono", "흑백 처리", 1),
    mv(dc("band", "포인트 색 띠", 0.7)),
    mv(dc("ring", "포인트 원", 0.6)),
    ly("label", "라벨 상자", 0.8),
    ly("slide", "옆에서 밀려오기", 0.6),
    ov("grain", "그레인", 0.5),
    xt(dc("giant", "거대 단어", 0.5)),
    xt(dc("streaks", "속도선", 0.4, false)),
    xt(ov("marquee", "흐르는 포인트 띠", 0.6)),
    xt(ly("shadow", "포인트 색 그림자", 0.5, false)),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  mono_grid: [
    xt(sc("scenery", "기본 도형 (그림 없을 때)", 0.8)),
    sc("paper", "흑백 사진 · 밝은 종이", 0.8),
    dc("grid", "가는 격자선", 0.5),
    mv(dc("index", "줄 번호 · 시간 표기", 0.7)),
    dc("rule", "줄 진행 굵은 선", 0.7),
    ov("invert", "흑백 반전 면", 0.6, false),
    ly("slide", "옆에서 밀려오기", 0.6),
    ov("grain", "종이 그레인", 0.3),
    xt(dc("crop", "재단선 표시", 0.6)),
    xt(dc("giant", "거대 외곽선 단어", 0.5, false)),
    xt(ov("marquee", "흐르는 가사 띠", 0.6, false)),
    xt(ly("shadow", "회색 그림자", 0.4, false)),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  corner_mincho: [
    ly("size", "글씨 크기", 0.5),
    ly("bleed", "화면 밖으로 걸치기", 0.6),
    ly("fade", "흐림에서 또렷하게", 0.7),
    ov("grain", "필름 그레인", 0.35),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6, false)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  giant_behind: [
    ly("giant", "큰 단어 진하게", 0.8),
    ly("glow", "큰 단어 빛", 0.3),
    ly("small", "아래 가사 진하게", 0.8),
    ov("vignette", "가장자리 어둡게", 0.5),
    ov("grain", "필름 그레인", 0.3),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6, false)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  char_tiles: [
    ly("tiles", "글자 칸 채우기", 0.6),
    ly("border", "칸 테두리", 0.6),
    ly("pop", "칸 튀어나오기", 0.4),
    ov("grain", "필름 그레인", 0.3),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7, false)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6, false)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  scrapbook_diary: [
    sc("lines", "줄 그어진 종이", 0.6),
    sc("margin", "왼쪽 여백 선", 0.5),
    sc("photo", "테이프로 붙인 사진", 0.9),
    sc("tape", "마스킹 테이프", 0.8),
    sc("stamp", "날짜 도장 (곡 시간)", 0.7),
    ly("circle", "표시한 단어에 동그라미", 0.8),
    ov("grain", "종이 질감", 0.3),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7, false)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6, false)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
  ],
  three_line: [
    sc("blur", "사진 흐리게", 0.4),
    sc("dim", "사진 어둡게", 0.7),
    ly("context", "앞 줄 · 다음 줄", 0.8),
    ly("fill", "부르는 대로 칠하기", 0.7),
    ly("glow", "지금 줄 빛", 0.3),
    ov("grain", "필름 그레인", 0.25),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("accent", "강조 단어 표시", 0.7)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("beat", "비트에 맞춰 빛남", 0.5, false)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
    xt(dc("keywords", "가사 단어에 맞춘 그림", 0.6, false)),
    xt(ov("wipe", "줄 바뀔 때 전환", 0.6, false)),
    ly("spacing", "줄 간격", 0.5),
  ],
  chat_room: [
    sc("wallpaper", "대화방 배경 그림", 0.5),
    sc("header", "위쪽 대화방 이름", 0.8),
    sc("inputbar", "아래 입력창", 0.8),
    ly("duet", "번갈아 대화 (왼쪽·오른쪽)", 0.6),
    ly("typing", "다음 줄 입력 중 표시", 0.7),
    ly("karaoke", "부르는 단어만 진하게", 0.5),
    ly("time", "보낸 시각", 0.6),
    ov("frame", "가로 화면의 휴대폰 테두리", 0.8),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.5)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
  ],
  social_feed: [
    sc("zoom", "사진 천천히 다가가기", 0.6),
    sc("shade", "사진 아래 그늘", 0.7),
    ly("caption", "설명 글에 앞 줄", 0.8),
    ov("hearts", "하트 떠오르기", 0.7),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
  ],
  desktop_screen: [
    sc("wallpaper", "기본 배경화면 (그림 없을 때)", 0.7),
    sc("menubar", "위쪽 메뉴 막대·시계", 0.8),
    sc("dock", "아래 앱 막대", 0.8),
    ly("caret", "깜빡이는 커서", 0.8),
    ly("pointer", "마우스 포인터", 0.7),
    xt(ov("opening", "오프닝 · 엔딩 제목 카드", 0.8)),
    xt(dc("climax", "! 줄 강조 연출", 0.6)),
    xt(ly("interlude", "간주 표시·카운트다운", 0.7)),
    xt(dc("pattern", "생성 배경 무늬", 0.7, false)),
  ],
};

/** Themes picked besides the background theme, at most this many (three in all). */
export const MAX_MIX_LOOKS = 2;

export const isThemedPresetId = (value: unknown): value is ThemedPresetId =>
  isLookPresetId(value) && value !== "classic";

/** Keeps known themes only, without repeats, and no more than MAX_MIX_LOOKS. */
export function sanitizeMixLooks(saved: unknown): ThemedPresetId[] {
  if (!Array.isArray(saved)) return [];
  const out: ThemedPresetId[] = [];
  for (const v of saved) if (isThemedPresetId(v) && !out.includes(v)) out.push(v);
  return out.slice(0, MAX_MIX_LOOKS);
}

export const lookElementKey = (preset: LookPresetId, id: string): string => `${preset}.${id}`;

/** The element's saved state, or its default. */
/** A theme's main (non-extra) elements in the order the side panel lists them: an element added at
 * the end of LOOK_ELEMENTS for saving can sit next to the one it belongs with. */
export function listedElements(preset: ThemedPresetId): LookElementDef[] {
  const main = LOOK_ELEMENTS[preset].filter((d) => !d.extra);
  const credit = main.find((d) => d.id === "credit");
  if (preset !== "album_jacket" || !credit) return main;
  const rest = main.filter((d) => d !== credit);
  const at = rest.findIndex((d) => d.id === "title") + 1;
  return [...rest.slice(0, at), credit, ...rest.slice(at)];
}

export function getLookElement(
  elements: Readonly<Record<string, LookElementState>>,
  preset: LookPresetId,
  id: string,
): LookElementState {
  const saved = elements[lookElementKey(preset, id)];
  if (saved) return saved;
  const def = isThemedPresetId(preset) ? LOOK_ELEMENTS[preset].find((d) => d.id === id) : undefined;
  return { on: def?.on ?? false, amount: def?.amount ?? 0 };
}

/** Picked themes in order: the background theme first, then the mixed ones. */
export function pickedLooks(style: Pick<StyleSettings, "lookPreset" | "mixLooks">): LookPresetId[] {
  return [style.lookPreset, ...style.mixLooks.filter((m) => m !== style.lookPreset)];
}

/** The theme that draws the lyrics: the chosen one when it is picked, else the background theme. */
export function lyricLookOf(
  style: Pick<StyleSettings, "lookPreset" | "mixLooks" | "lyricLook">,
): LookPresetId {
  const picked = pickedLooks(style);
  return style.lyricLook && picked.includes(style.lyricLook) ? style.lyricLook : style.lookPreset;
}

/** True when an element of a picked theme is drawn with the current roles. */
export function elementInEffect(
  style: Pick<StyleSettings, "lookPreset" | "mixLooks" | "lyricLook">,
  preset: ThemedPresetId,
  def: LookElementDef,
): boolean {
  if (def.role === "scene") return style.lookPreset === preset;
  if (def.role === "lyrics") return lyricLookOf(style) === preset;
  return pickedLooks(style).includes(preset);
}

/** Effective strength: 0 when off. */
export function lookElementAmount(
  elements: Readonly<Record<string, LookElementState>>,
  preset: LookPresetId,
  id: string,
): number {
  const st = getLookElement(elements, preset, id);
  return st.on ? st.amount : 0;
}

/** Keeps only well-formed entries from saved data. */
/** How far a movable element can be shrunk or grown. */
export const MIN_ELEMENT_SIZE = 0.3;
export const MAX_ELEMENT_SIZE = 3;

export function sanitizeLookElements(saved: unknown): Record<string, LookElementState> {
  const out: Record<string, LookElementState> = {};
  if (!saved || typeof saved !== "object") return out;
  for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
    if (!v || typeof v !== "object") continue;
    // Settings for a theme that was removed from the app have nothing left to switch
    if (!isLookPresetId(k.split(".")[0])) continue;
    const { on, amount, x, y, rot, size } = v as Record<string, unknown>;
    if (typeof on === "boolean" && typeof amount === "number" && Number.isFinite(amount)) {
      const st: LookElementState = { on, amount: Math.min(1, Math.max(0, amount)) };
      const fin = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
      if (fin(x)) st.x = Math.min(0.6, Math.max(-0.6, x));
      if (fin(y)) st.y = Math.min(0.6, Math.max(-0.6, y));
      if (fin(rot)) st.rot = Math.min(180, Math.max(-180, rot));
      if (fin(size)) st.size = Math.min(MAX_ELEMENT_SIZE, Math.max(MIN_ELEMENT_SIZE, size));
      out[k] = st;
    }
  }
  return out;
}

/**
 * Element switches for a save made with the retired classic look: it becomes the album jacket
 * theme, and the classic effects the user had on or off carry over to the matching elements.
 * Entries the save already has are kept.
 */
export function classicToAlbumElements(
  style: Partial<StyleSettings> | undefined,
  fx: Partial<FxToggles> | undefined,
  elements: Readonly<Record<string, LookElementState>>,
): Record<string, LookElementState> {
  const s = style ?? {};
  const x = fx ?? {};
  const particles =
    s.particles !== false &&
    (x.particleBlue === true || x.particleYellow === true || x.particleWhite === true);
  const carried: Record<string, boolean | undefined> = {
    next: s.nextPreview,
    ghost: x.ghostWords,
    impact: x.fxImpact,
    underline: x.firstWordUnderline,
    particles: s.particles === undefined && fx === undefined ? undefined : particles,
    bokeh: x.introBokeh,
    intro: x.introGuide,
    flash: s.flashInvert,
    letterbox: s.letterbox,
  };
  const out = { ...elements };
  for (const [id, on] of Object.entries(carried)) {
    const key = lookElementKey("album_jacket", id);
    if (typeof on !== "boolean" || key in out) continue;
    out[key] = { on, amount: getLookElement({}, "album_jacket", id).amount };
  }
  return out;
}
