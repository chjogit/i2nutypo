import type { LookElementState, LanguageCode, LyricLine } from "@/types/project";
import { getLookPreset, type ThemedPresetId } from "./presets";

export interface ThemeRecommendation {
  /** Primary background theme (`lookPreset`). */
  lookPreset: ThemedPresetId;
  /** Up to two mixed themes (`mixLooks`) whose decor & overlay harmonize with the primary theme. */
  mixLooks: ThemedPresetId[];
  /** Optional dedicated lyric renderer theme (`lyricLook`), or null to use the background theme. */
  lyricLook: ThemedPresetId | null;
  /** Fine-tuned element overrides for this recipe. */
  lookElements?: Record<string, LookElementState>;
  /** Normalized confidence / match score (0..1). */
  confidence: number;
  /** Concise Korean explanation of why this theme & mix fits the song. */
  reason: string;
  /** Detected mood tags that triggered this recommendation. */
  tags: string[];
}

interface ThemeProfile {
  id: ThemedPresetId;
  /** Ideal BPM window [min, max, sweetSpot]. */
  bpmRange: [number, number, number];
  /** Ideal energy/intensity level (0 = quiet acoustic/ballad, 1 = high-octane rock/electronic). */
  energy: number;
  /** Multilingual keyword patterns weighted by relevance. */
  keywords: ReadonlyArray<{ pattern: RegExp; weight: number; tag: string }>;
  /** Curated mix recipes paired with this theme. */
  mixRecipes: ReadonlyArray<{
    mixLooks: ThemedPresetId[];
    lyricLook: ThemedPresetId | null;
    condition?: "high-energy" | "low-energy" | "japanese" | "default";
    note: string;
  }>;
  /** Bonus when lyrics contain vertical-friendly Japanese text. */
  japaneseAffinity?: number;
  /** Bonus when the song has many accented/impact words. */
  accentAffinity?: number;
}

const THEME_PROFILES: readonly ThemeProfile[] = [
  {
    id: "digital_crt",
    bpmRange: [105, 185, 135],
    energy: 0.78,
    keywords: [
      {
        pattern:
          /디지털|사이버|컴퓨터|화면|모니터|픽셀|게임|네트워크|인터넷|데이터|코드|시스템|가상|미래|기계|로봇|신호|전파|로그인|프로그램|전자|도쿄|도시|デジタル|サイバー|画面|ピクセル|ゲーム|ネット|データ|コード|システム|仮想|未来|機械|ロボット|電波|電子|digital|cyber|pixel|screen|monitor|crt|system|code|data|virtual|arcade|matrix|futuristic|tech|glitch/gi,
        weight: 3.4,
        tag: "디지털·CRT",
      },
      {
        pattern:
          /네온|불빛|밤거리|연결|메시지|알림|기억|목소리|ネオン|都市|メッセージ|声|neon|city|signal|connect/gi,
        weight: 1.5,
        tag: "사이버·레트로",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "digital_crt",
        condition: "default",
        note: "테마 하나만",
      },
    ],
  },
  {
    id: "mono_grid",
    bpmRange: [80, 140, 108],
    energy: 0.5,
    keywords: [
      {
        pattern:
          /흑백|하얀|흰|검은|까만|모던|미니멀|단순|정리|선|여백|조용히|담담|건조|차분|빈방|白黒|白い|黒い|モダン|シンプル|余白|静か|淡々|monochrome|black|white|modern|minimal|simple|clean|space|quiet|plain/gi,
        weight: 3.2,
        tag: "모던·흑백",
      },
      {
        pattern: /도시|아침|커피|일상|출근|창문|都会|朝|日常|窓|city|morning|coffee|daily|window/gi,
        weight: 1.3,
        tag: "담백한 일상",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "mono_grid",
        condition: "default",
        note: "흰 종이와 검은 글자만, 격자선과 반전 면",
      },
    ],
  },
  {
    id: "corner_mincho",
    bpmRange: [60, 130, 92],
    energy: 0.4,
    keywords: [
      {
        pattern:
          /그림|일러스트|풍경|계절|여름|기억|추억|마음|너에게|イラスト|景色|季節|夏|記憶|思い出|心|君へ|illustration|scenery|season|summer|memory|heart/gi,
        weight: 3,
        tag: "일러스트·서정",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "corner_mincho",
        condition: "default",
        note: "그림 위 양쪽 모서리에 걸친 큰 명조",
      },
    ],
  },
  {
    id: "giant_behind",
    bpmRange: [90, 170, 128],
    energy: 0.7,
    keywords: [
      {
        pattern: /이름|단 하나|외쳐|名前|ただ一つ|叫|name|only one|scream|shout/gi,
        weight: 3,
        tag: "한 단어 강조",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "giant_behind",
        condition: "default",
        note: "화면보다 크게 깔린 한 단어와 작은 가사",
      },
    ],
  },
  {
    id: "char_tiles",
    bpmRange: [70, 140, 100],
    energy: 0.5,
    keywords: [
      {
        pattern:
          /한 글자|글자|편지|약속|조용|밤|고요|文字|手紙|約束|静か|夜|letter|word|promise|quiet|night/gi,
        weight: 3,
        tag: "글자·조용함",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "char_tiles",
        condition: "default",
        note: "글자마다 놓이는 반투명 방석",
      },
    ],
  },
  {
    id: "scrapbook_diary",
    bpmRange: [80, 140, 108],
    energy: 0.45,
    keywords: [
      {
        pattern:
          /일기|하루|오늘|사진|날짜|기록|여행|추억|日記|今日|写真|日付|記録|旅|diary|today|photo|date|record|trip|travel/gi,
        weight: 3,
        tag: "일기·기록",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "scrapbook_diary",
        condition: "default",
        note: "다이어리 종이와 붙인 사진, 손글씨",
      },
    ],
  },
  {
    id: "three_line",
    bpmRange: [60, 120, 84],
    energy: 0.35,
    keywords: [
      {
        pattern:
          /너를|그리워|보고 싶|안녕|이별|눈물|밤하늘|会いたい|さよなら|涙|恋しい|miss|goodbye|tears|lonely/gi,
        weight: 3,
        tag: "감성 발라드",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "three_line",
        condition: "default",
        note: "어두운 사진 위 3줄, 지금 줄만 칠해짐",
      },
    ],
  },
  {
    id: "flat_type",
    bpmRange: [115, 195, 145],
    energy: 0.88,
    accentAffinity: 1.4,
    keywords: [
      {
        pattern:
          /터져|폭발|소리쳐|외쳐|달려|질주|멈추지|부숴|깨뜨려|강렬|불타|에너지|파워|쇼크|임팩트|스피드|락|밴드|비트|드럼|베이스|혁명|자유|전부|爆発|叫べ|走れ|止まらない|壊せ|燃えろ|エネルギー|パワー|衝撃|スピード|ロック|革命|explode|shout|scream|run|unstoppable|break|smash|power|impact|energy|rock|punk|riot|boom|slam/gi,
        weight: 3.3,
        tag: "모션 타이포·임팩트",
      },
      {
        pattern: /지금|바로|여기서|일어나|던져|날아|끝까지|今|ここで|立ち上がれ|now|right|stand|fly/gi,
        weight: 1.4,
        tag: "고에너지",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "flat_type",
        condition: "default",
        note: "테마 하나만",
      },
    ],
  },
  {
    id: "mono_accent",
    bpmRange: [90, 165, 122],
    energy: 0.72,
    accentAffinity: 1.1,
    keywords: [
      {
        pattern:
          /흑백|모노|회색|잿빛|빨간|붉은|단하나|유일한|시선|차갑게|도시|고독|스타일|시크|그림자|대비|거짓말|진실|경계|선명한|립스틱|장미|피|モノクロ|白黒|灰色|赤い|唯一|視線|都会|孤独|影|嘘|真実|境界|鮮やか|薔薇|mono|monochrome|grayscale|grey|gray|red|contrast|sharp|minimal|urban|truth|lie|rose|line/gi,
        weight: 3.2,
        tag: "모노·포인트 컬러",
      },
      {
        pattern: /바라만|봐도|차라리|대신에|돌아가|심장|눈빛|見つめる|戻る|眼差し|stare|return|eyes|alone/gi,
        weight: 1.4,
        tag: "세련된 대비",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "mono_accent",
        condition: "default",
        note: "테마 하나만",
      },
    ],
  },
  {
    id: "ballad_hud",
    bpmRange: [58, 108, 78],
    energy: 0.25,
    keywords: [
      {
        pattern:
          /발라드|이별|안녕|그리움|그리워|보고싶|눈물|울어|아파|가슴|기억|추억|시간|계절|혼자|외로|빈자리|편지|목소리|약속|미안|고마워|사랑했|잊지|못해|別れ|さよなら|恋しい|会いたい|涙|泣く|痛い|胸|記憶|思い出|時間|一人|孤独|手紙|声|約束|ごめん|ありがとう|ballad|goodbye|farewell|miss|missing|tears|cry|ache|memory|memories|letter|voice|sorry|lonely|without/gi,
        weight: 3.2,
        tag: "감성 발라드·HUD",
      },
      {
        pattern:
          /밤|잠에|들지|버텼던|돌아가고파|그때로|그대로|夜|眠り|あの頃|戻りたい|tonight|want|you|back/gi,
        weight: 1.6,
        tag: "서정적 아련함",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "ballad_hud",
        condition: "default",
        note: "테마 하나만",
      },
    ],
  },
  {
    id: "album_jacket",
    bpmRange: [70, 150, 102],
    energy: 0.5,
    keywords: [
      {
        pattern:
          /앨범|레코드|바이닐|턴테이블|노래|음악|멜로디|트랙|라디오|이어폰|헤드폰|플레이리스트|스튜디오|마이크|보컬|리듬|코드|기타|피아노|듣고|들려|불러|アルバム|レコード|歌|音楽|メロディ|トラック|ラジオ|イヤホン|ヘッドホン|プレイリスト|ボーカル|リズム|ギター|ピアノ|album|vinyl|record|turntable|song|music|melody|track|radio|playlist|vocal|guitar|piano|listen/gi,
        weight: 3.1,
        tag: "앨범 자켓·레코드",
      },
      {
        pattern: /밤|너의|이름|다시|돌아와|기억|우리|시간|夜|名前|もう一度|remember|tonight|together/gi,
        weight: 1.2,
        tag: "뮤직 플레이어",
      },
    ],
    mixRecipes: [
      {
        mixLooks: [],
        lyricLook: "album_jacket",
        condition: "default",
        note: "테마 하나만",
      },
    ],
  },
];

export interface SongFeatures {
  lines: readonly LyricLine[];
  bpm: number;
  language?: LanguageCode;
  /** Optional average audio energy (0..1) if analyzed. */
  audioEnergy?: number;
}

/**
 * Analyzes the song's lyrics (main text, pronunciation, and translation),
 * pacing (line density, word rate, BPM), and accent density to score and rank
 * all 20 themes, returning the top recommendations with ready-to-apply mix
 * combinations and element settings.
 */
/**
 * Themes ranked for a song by its lyric words, tempo and language. `only`
 * limits the candidates, e.g. to the three themes the beginner page offers.
 */
export function recommendThemes(
  features: SongFeatures,
  topK = 4,
  only?: readonly ThemedPresetId[],
): ThemeRecommendation[] {
  const { lines, bpm } = features;
  const fullText = lines.map((l) => `${l.cleanText} ${l.pronText} ${l.transText}`).join("\n");

  const hasJa = /[\u3040-\u30FF\u4E00-\u9FAF]/.test(fullText);
  const totalWords = Math.max(
    1,
    lines.reduce((acc, l) => acc + l.words.length, 0),
  );
  const accentWords = lines.reduce((acc, l) => acc + l.words.filter((w) => w.isAccent).length, 0);
  const accentRatio = accentWords / totalWords;

  // Estimate song pace from lyric timing when available, blended with BPM
  let avgWordsPerSec = 2.2;
  if (lines.length >= 2) {
    const span = Math.max(4, lines[lines.length - 1].endTime - lines[0].startTime);
    avgWordsPerSec = totalWords / span;
  }
  const bpmNorm = Math.min(1, Math.max(0, (bpm - 65) / 105));
  const paceNorm = Math.min(1, Math.max(0, (avgWordsPerSec - 1.2) / 3.2));
  const estimatedEnergy =
    features.audioEnergy !== undefined
      ? features.audioEnergy * 0.5 + bpmNorm * 0.3 + paceNorm * 0.2
      : bpmNorm * 0.45 + paceNorm * 0.35 + Math.min(1, accentRatio * 2.2) * 0.2;

  const profiles = only ? THEME_PROFILES.filter((p) => only.includes(p.id)) : THEME_PROFILES;
  const scored = profiles.map((profile) => {
    let keywordScore = 0;
    const matchedTags: string[] = [];

    for (const kw of profile.keywords) {
      const matches = fullText.match(kw.pattern);
      if (matches && matches.length > 0) {
        // Diminishing returns so a single repeated word doesn't overwhelm everything
        const countFactor = Math.min(3.2, 1 + Math.log2(matches.length) * 0.65);
        keywordScore += kw.weight * countFactor;
        if (!matchedTags.includes(kw.tag)) matchedTags.push(kw.tag);
      }
    }

    // BPM Gaussian affinity
    const [minBpm, maxBpm, sweetBpm] = profile.bpmRange;
    const bpmDist = Math.abs(bpm - sweetBpm);
    const bpmSpan = Math.max(20, (maxBpm - minBpm) * 0.65);
    const bpmScore = Math.exp(-(bpmDist * bpmDist) / (2 * bpmSpan * bpmSpan)) * 2.2;

    // Energy affinity
    const energyDiff = Math.abs(estimatedEnergy - profile.energy);
    const energyScore = Math.max(0, 1 - energyDiff * 1.4) * 1.8;

    // Script & accent affinities
    const jaScore = hasJa && profile.japaneseAffinity ? profile.japaneseAffinity : 0;
    const accScore = profile.accentAffinity ? Math.min(1.5, accentRatio * 3.5) * profile.accentAffinity : 0;

    const rawTotal = keywordScore + bpmScore + energyScore + jaScore + accScore;

    // Pick best mix recipe for current condition
    const condition =
      hasJa && profile.mixRecipes.some((r) => r.condition === "japanese")
        ? "japanese"
        : estimatedEnergy >= 0.62 && profile.mixRecipes.some((r) => r.condition === "high-energy")
          ? "high-energy"
          : estimatedEnergy <= 0.4 && profile.mixRecipes.some((r) => r.condition === "low-energy")
            ? "low-energy"
            : "default";

    const recipe =
      profile.mixRecipes.find((r) => r.condition === condition) ??
      profile.mixRecipes.find((r) => r.condition === "default") ??
      profile.mixRecipes[0];

    const presetMeta = getLookPreset(profile.id);
    const tagSummary = matchedTags.length > 0 ? matchedTags.slice(0, 2).join(" · ") : `${bpm}BPM 템포`;
    const reason = `${tagSummary} 분위기에 어울리는 「${presetMeta.label}」 중심 조합 (${recipe.note})`;

    return {
      profile,
      rawTotal,
      matchedTags: matchedTags.length > 0 ? matchedTags : [`${bpm}BPM 맞춤`],
      recipe,
      reason,
    };
  });

  scored.sort((a, b) => b.rawTotal - a.rawTotal);
  const topRaw = Math.max(1, scored[0]?.rawTotal ?? 1);

  return scored.slice(0, topK).map((item, idx) => {
    // Normalize confidence into a meaningful 0.65..0.98 range
    const ratio = item.rawTotal / topRaw;
    const confidence = Number(Math.min(0.98, Math.max(0.62, 0.58 + ratio * 0.38 - idx * 0.02)).toFixed(2));
    return {
      lookPreset: item.profile.id,
      mixLooks: item.recipe.mixLooks,
      lyricLook: item.recipe.lyricLook,
      confidence,
      reason: item.reason,
      tags: item.matchedTags,
    };
  });
}
