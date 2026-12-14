import type { FinishSettings } from "./finish";

export type LanguageCode = "ko-KR" | "ja-JP" | "en-US";

export type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4" | "4:5" | "21:9";

export type DisplayMode = "sentence" | "word";

export type MotifId =
  | "bokeh_scope"
  | "starburst_flash"
  | "bracket_scope"
  | "dark_chain"
  | "grid_timeline"
  | "lockscreen_ui"
  | "moon_window"
  | "yoha_moon_card"
  | "vortex_tunnel"
  | "neon_godray"
  | "analog_notebook"
  | "film_shards";

export interface CollabPart {
  partId: string;
  creator: string;
  title: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  secondaryColor: string;
  motif: MotifId;
}

export type WordEffect = "normal" | "slice" | "stretch" | "drop" | "blur" | "mirror" | "impact";

export interface LyricWord {
  text: string;
  isFirstWord: boolean;
  /** The user put a manual line break ("/n") right before this word. */
  breakBefore?: boolean;
  /** Seconds from the start of the line. */
  startOffset: number;
  endOffset: number;
  /**
   * Set when the line is timed character by character (the detail timeline):
   * seconds from the start of the line at which each character of text appears.
   */
  chars?: number[];
  effect: WordEffect;
  isAccent: boolean;
}

/** Style a single lyric line can set for itself (custom mode). */
export interface LineStyle {
  /** Glitch strength, 0..1. */
  glitch?: number;
  /** Shake strength, 0..1. */
  shake?: number;
  /** Text size multiplier, 0.5..2. */
  size?: number;
  /**
   * Text box width multiplier, 0.3..1.6: how wide the lyrics may run before
   * wrapping, without changing the text size (column spacing for vertical lyrics).
   */
  width?: number;
  /** Text box height multiplier, 0.5..2: row spacing (column length, so the wrap, for vertical lyrics). */
  height?: number;
  /** 1: kept as it is when the automatic composition rolls the lines again. */
  lock?: number;
  /** 1: a white flash and a jolt when the line starts (written as "!" at the end of the line). */
  flash?: number;
  /** The line's own lyric motion (1-based number in MOTIONS); none: the theme picks one. */
  motion?: number;
  /** 1: lyrics across, 2: in columns (vertical); none: as the whole video. */
  orient?: number;
}

export interface LyricLine {
  index: number;
  /** Absolute seconds on the song timeline. */
  startTime: number;
  endTime: number;
  /** Main (kinetic) text as typed, including *accent* markers. */
  rawText: string;
  cleanText: string;
  /** Bottom subtitle row 1, e.g. Korean pronunciation of a Japanese line. */
  pronText: string;
  /** Bottom subtitle row 2, e.g. Korean meaning. */
  transText: string;
  /** Moves this line's lyrics from their usual place, as a share of the frame width / height. */
  offsetX: number;
  offsetY: number;
  /** This line's own style settings; a missing key follows the whole video's setting. */
  lineStyle: LineStyle;
  /**
   * Written with a leading "&": sung over the line before it (chorus, duet).
   * Drawn next to the active line instead of replacing it, and left out of the
   * automatic sync, which moves it along with that line.
   */
  overlap: boolean;
  /**
   * When each word (or each character) appears, as a share of the line's
   * length, set on the detail timeline. Missing: the words are spread evenly.
   */
  timing?: number[];
  firstWord: string;
  tokens: string[];
  words: LyricWord[];
  collabPartId: string;
  isBigLine: boolean;
  cameraAngle: number;
}

export type AudioSource =
  | { kind: "none" }
  | {
      kind: "upload";
      fileName: string;
      mimeType: string;
      /** Object URL; only valid for the current page session. */
      objectUrl: string;
      duration: number;
    };

/**
 * Whole-frame look modeled on illustrated lyric MVs. "classic" is the retired kinetic renderer:
 * it stays in the union only so old saves can be read, and loading turns it into "album_jacket".
 */
export type LookPresetId =
  | "classic"
  | "album_jacket"
  | "pop_cutout"
  | "tint_panels"
  | "ballad_hud"
  | "cinematic_fantasy"
  | "digital_crt"
  | "dark_glitch"
  | "summer_film"
  | "flat_type"
  | "eclipse_nebula"
  | "mono_accent"
  | "vintage_paper"
  | "pastel_dream"
  | "crimson_ink"
  | "sakura_breeze"
  | "snow_night"
  | "rain_window"
  | "manga_panel"
  | "deep_sea"
  | "neon_sign"
  | "mono_grid"
  | "aura_gradient"
  | "riso_print"
  | "city_night_drive"
  | "notebook_diary"
  | "y2k_chrome"
  | "chat_room"
  | "social_feed"
  | "desktop_screen";

export interface IllustrationSettings {
  /** Background: slow zoom/pan amount, 0..1. Ignored while locked. */
  motion: number;
  /** Background stays still at its set framing (no zoom/pan, no dragging). */
  bgLocked: boolean;
  /** Background framing: pan in -1..1 of the free margin on each axis, zoom 1..3. */
  bgX: number;
  bgY: number;
  bgZoom: number;
  /** Character stays put: no beat bounce or sway, no dragging. */
  charLocked: boolean;
  /** Character center x and feet y, as shares of the frame. */
  charX: number;
  charY: number;
  /** Character height as a share of the frame height. */
  characterScale: number;
  charFlip: boolean;
  /** Character PNG bounces on the beat. */
  beatBounce: boolean;
  /** How much the character sways, tilts and bounces, 0..1; 0.5 is each theme's own amount. */
  charShake: number;
  /**
   * Times the character leaves and comes back, in time order. While it is gone
   * the no-lyric cells are off; once it is back, the cells it covers at its new
   * place are used instead of the user's cells.
   */
  charCues: CharacterCue[];
  showCharacter: boolean;
  /** Keep lyrics and subtitles out of the cells marked in noTextCells. */
  avoidCharacter: boolean;
  /** The 4x4 cells (0..15, left to right, top to bottom) the user marked as no-lyrics zones. */
  noTextCells: boolean[];
}

/** How a picture leaves or comes on; "cut" switches at once with no effect. */
export type CueEffect = "cut" | "fade" | "wipeDown" | "wipeSide" | "iris";

export interface CharacterCue {
  /** Seconds on the song timeline when the character starts to leave. */
  hideAt: number;
  /** Seconds when it starts to come back; it stays at its new place after that. */
  showAt: number;
  effect: CueEffect;
  /** Length of each transition in seconds. */
  fade: number;
  /** Where it comes back: center x and feet y as shares of the frame. */
  x: number;
  y: number;
}

export interface LookElementState {
  on: boolean;
  /** Strength 0..1 while on. */
  amount: number;
  /** Move from the theme's own place, as shares of the frame width / height (movable elements only). */
  x?: number;
  y?: number;
  /** Turn in degrees around the element's center (movable elements only). */
  rot?: number;
  /** Size multiplier around the element's center, 0.3..3 (movable elements only); missing is 1. */
  size?: number;
}

/** A local image picked by the user; only an object URL is kept. */
export interface ImageAsset {
  fileName: string;
  objectUrl: string;
}

export interface IllustrationAssets {
  background: ImageAsset | null;
  character: ImageAsset | null;
  /** Album cover for the album jacket theme; the background stands in when missing. */
  cover: ImageAsset | null;
}

/** One stretch of time a prop is on screen, with its own placement. */
export interface PropClip {
  id: string;
  /** Seconds on the song timeline. */
  start: number;
  end: number;
  /** Center as shares of the frame width / height. */
  x: number;
  y: number;
  /** Height as a share of the frame height. */
  scale: number;
  /** Turn in degrees. */
  rot: number;
  /** 0..1. */
  opacity: number;
  /** How it comes on at the clip start, and how long that takes in seconds. */
  enter: CueEffect;
  enterSec: number;
  /** How it goes away at the clip end, and how long that takes. */
  exit: CueEffect;
  exitSec: number;
  /** Sway and tilt, 0..1. */
  shake: number;
  /** Bounce on the beat, 0..1. */
  beat: number;
  /** The 4x4 cells (as noTextCells) the lyrics keep out of while this clip is on screen. */
  cells: boolean[];
  /** Drawn over the lyrics instead of behind them. */
  front: boolean;
  flip: boolean;
  /** Part of the picture masked off, or filled with a color; missing when there is none. */
  mask?: PropMask;
}

/**
 * A mask on an illustration clip. The area is a rectangle or ellipse in the
 * picture's own box (shares 0..1 of its width and height), so it moves, turns
 * and scales with the picture.
 */
export interface PropMask {
  on: boolean;
  shape: "rect" | "ellipse";
  /** Center and size of the area, as shares of the picture's box. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Soft edge, 0..1 (a share of the area's smaller side). */
  feather: number;
  /** "inside": the area is masked; "outside": everything but the area is. */
  target: "inside" | "outside";
  /** Color laid on the masked part; colorAlpha 0 leaves it see-through. */
  color: string;
  colorAlpha: number;
  /** Color only where the picture has pixels (its silhouette), or over the whole masked area. */
  fill: "picture" | "area";
}

/** A stretch of the song drawn with its own themes instead of the ones picked for the whole video. */
export interface ThemeClip {
  id: string;
  /** Seconds on the song timeline. */
  start: number;
  end: number;
  lookPreset: Exclude<LookPresetId, "classic">;
  mixLooks: Exclude<LookPresetId, "classic">[];
  lyricLook: Exclude<LookPresetId, "classic"> | null;
  /** The clip's own theme colors over its background theme's palette; missing keys use the palette. */
  colors?: Partial<ThemeColors>;
}

/** Theme colors (not the subtitles', which the subtitle panel sets). */
export type ThemeColors = Pick<StyleSettings, "bgColor" | "textColor" | "accentColor" | "secondaryColor">;

/**
 * How the lyrics move and are set, apart from their colors (lib/render/kinetic):
 * "theme" lets each theme draw them its own way.
 */
export type MotionStyleId = "theme" | "smooth_reveal" | "hype_pop" | "editorial_blur" | "highlight_box";
/** Background drawn from the user's colors instead of the theme's ("theme" keeps the theme's). */
export type KineticBackground = "theme" | "solid" | "spotlight" | "aurora";
/** When a motion style brings words in: as each is sung, or the whole line at its start in a wave. */
export type KineticReveal = "sung" | "line";

/** Lyrics across (horizontal) or in columns (vertical); auto: as the theme sets them. */
export type LyricOrientation = "auto" | "horizontal" | "vertical";
/** Generated background pattern drawn by a theme's "pattern" element; "auto" uses the theme's own. */
export type BgPattern =
  "auto" | "waves" | "blobs" | "peaks" | "steps" | "lowpoly" | "scatter" | "topo" | "blur";

/** A filter on the background video alone (style.bgVideoFilter); the lyrics and decorations keep their colors. */
export interface BgVideoFilter {
  /** 1 leaves the video as it is. */
  brightness: number;
  contrast: number;
  saturate: number;
  /** Degrees, -180..180. */
  hue: number;
  /** 0..1, up to 2% of the frame height. */
  blur: number;
  tint: ColorFilter["kind"];
  /** 0..1. */
  tintAmount: number;
}

/** Whole-frame color filter over everything but the subtitles. */
export interface ColorFilter {
  kind: "none" | "blue" | "yellow" | "mono";
  /** Strength 0..1. */
  amount: number;
}

/**
 * An extra picture the user added (a prop, a sticker, an object). It keeps
 * its place in the project's list while off the timeline; on the timeline
 * it gets a lane of its own.
 */
export interface PropAsset {
  id: string;
  fileName: string;
  /** Object URL; only valid for the current page session. */
  objectUrl: string;
  /** Natural size, for the aspect ratio. */
  width: number;
  height: number;
  onTimeline: boolean;
  clips: PropClip[];
  /** Set for a moving illustration: a video file that plays from each clip's start, looping. */
  video?: { duration: number };
  /** Set for a Lottie animation (JSON): plays from each clip's start, looping; poster is a small still for lists. */
  lottie?: { duration: number; poster: string };
  /** Set for a 3D model (GLB / glTF): drawn by the app from its own camera, turning as set. */
  model?: ModelLayer;
  /** Set for a layered illustration (PSD) whose parts move: head nod, blinking, talking, hair sway. */
  puppet?: PuppetLayer;
  /** Set for a layer made in the app (text or a shape) instead of an uploaded file; objectUrl is "". */
  made?: MadeLayer;
}

/**
 * What one part of a layered illustration does. Eyes, mouth and hair move
 * with the head; "body" stays put; "off" is not drawn.
 */
export type PuppetRole =
  | "body"
  | "head"
  | "eyesOpen"
  | "eyesClosed"
  | "mouthClosed"
  | "mouthOpen"
  | "hairFront"
  | "hairBack"
  | "off";

/** One drawable part of a layered illustration, in the file's order from the bottom up. */
export interface PuppetPart {
  /** The layer's name in the file, with its group names ("머리/눈"). */
  name: string;
  role: PuppetRole;
}

/** How a layered illustration (PSD) moves; the parts are read again from the file. */
export interface PuppetLayer {
  /** Small still for lists and lanes (data URL). */
  poster: string;
  parts: PuppetPart[];
  /** Head nod on the beat and a slow breath, 0..1. */
  nod: number;
  /** How often the eyes blink, 0..1 (0 never). */
  blink: number;
  /** Mouth moving while a lyric word is sung, 0..1 (0 still). */
  talk: number;
  /** Hair swaying, 0..1. */
  sway: number;
}

/** How a 3D model layer is shown; the picture is square. */
export interface ModelLayer {
  /** Small still for lists and lanes (data URL). */
  poster: string;
  /** Turns per minute around the upright axis; negative turns the other way. */
  spin: number;
  /** Lean towards the viewer, in degrees. */
  tilt: number;
  /** Gentle up-and-down float, 0..1. */
  float: number;
  /** Seconds of the longest animation inside the file; 0 or missing when it has none. */
  animDuration?: number;
  /** Plays the file's own animations (looping from the clip start); on unless turned off. */
  anim?: boolean;
}

/** Font families a text layer can use; all are bundled with the app. */
export type MadeFont = "sans" | "display" | "mono";

/** Shapes a shape layer can draw. */
export type MadeShape = "rect" | "ellipse" | "triangle" | "star" | "bar";

/**
 * A layer drawn by the app rather than uploaded: free text apart from the
 * lyrics (a title, a caption) or a plain shape. It is drawn once into a
 * picture and then placed, timed and animated like any illustration.
 */
export type MadeLayer =
  | {
      kind: "text";
      text: string;
      font: MadeFont;
      weight: 400 | 700 | 900;
      color: string;
      /** Outline width as a share of the type size, 0 for none. */
      outline: number;
      outlineColor: string;
    }
  | {
      kind: "shape";
      shape: MadeShape;
      color: string;
      /** 0 fills the shape; otherwise the outline width as a share of the shape's short side. */
      stroke: number;
      /** Corner rounding for rect and bar, 0..0.5 of the short side. */
      radius: number;
    };

/** Fine controls that apply to every look (the "상세" tab). */
export interface DetailSettings {
  /** Glitch strength 0..1; 0.5 is each look's own default. */
  glitch: number;
  /** Shake strength 0..1; 0.3 is each look's own default, higher adds a beat shake to the whole frame. */
  shake: number;
  /** Shift of all lyrics, as shares of the frame width/height (-0.5..0.5). */
  lyricX: number;
  lyricY: number;
  /** Shift of the bottom subtitles, as shares of the frame width/height. */
  subtitleX: number;
  subtitleY: number;
}

/** Always "custom" now: every user adjustment applies. "preset" is only read from old saves and turned into "custom". */
export type StyleMode = "preset" | "custom";

/** One row of the role credits: what someone did, and their name. */
export interface CreditRole {
  role: string;
  name: string;
}

/** How the role credits are laid out: rolling up, a still list, or a small block in a corner. */
export type CreditLayout = "roll" | "list" | "corner";

/** Credits by role (vocals, mix, illustration…), shown at the start or the end of the video. */
export interface RoleCredits {
  items: CreditRole[];
  layout: CreditLayout;
  at: "start" | "end";
  /** Seconds they show, 3..30. */
  sec: number;
}

/** Where the song credit is drawn. */
export type CreditPlacement = "fixed" | "subtitle";

/** The album jacket's record coming out of the sleeve at the start and going back at the end. */
export interface AlbumLpSettings {
  on: boolean;
  /** Seconds after the song starts that the record comes out, and before it ends that it is back in (0..10). */
  lead: number;
  /** Slide speed, 0.5..1.5 (1 = about 1.6 seconds). */
  speed: number;
}

export interface StyleSettings {
  styleMode: StyleMode;
  lookPreset: LookPresetId;
  /**
   * Up to two more themes picked besides the background theme (lookPreset).
   * Their decor and overlay elements are drawn over it; elements of every
   * theme are keyed "<preset>.<element>" in lookElements.
   */
  mixLooks: Exclude<LookPresetId, "classic">[];
  /** Which picked theme draws the lyrics (shape and motion); null means the background theme. */
  lyricLook: Exclude<LookPresetId, "classic"> | null;
  illustration: IllustrationSettings;
  /** Per-theme element switches, keyed "<preset>.<element>"; missing keys use the element default. */
  lookElements: Record<string, LookElementState>;
  /** Lyric font family picked in the lyrics section (lib/fonts/catalog); empty uses the theme's font. */
  lyricFont: string;
  /** Song title and credit line drawn by the album jacket theme; empty draws nothing. */
  coverTitle: string;
  coverCredit: string;
  /** Where the credit line sits: "fixed" in the theme's own place (default), "subtitle" at the subtitle position. */
  creditPlacement?: CreditPlacement;
  /** Credits by role; missing (or no named rows) draws nothing. */
  roleCredits?: RoleCredits;
  /** Album jacket: the record slides out of the sleeve after the song starts and back in before it ends. */
  albumLp?: AlbumLpSettings;
  detail: DetailSettings;
  /** Final color grade and filters over the whole frame; missing means none. */
  finish?: FinishSettings;
  /** Themes for stretches of the song (theme timeline); outside them the picks above apply. */
  themeClips: ThemeClip[];
  /** Theme and illustration clips snap to the lyric lines' starts and ends while dragged. */
  snapToLyrics: boolean;
  /** Motion held for this many frames at 24 fps (1 = smooth, 2 or 3 = limited animation). */
  frameStep: 1 | 2 | 3;
  /** Keeps the middle of the frame free for a character: lyrics go left and right in turn (top and bottom in portrait). */
  centerClear: boolean;
  /**
   * Lyric motions each theme uses (ids from lib/render/looks/motions), five of
   * its eight picked per song; a theme missing here uses its first five.
   */
  motionPicks: Partial<Record<Exclude<LookPresetId, "classic">, string[]>>;
  /** The song the motion picks were made for ("file name|seconds"); another song picks again. */
  motionSong: string;
  /** Blue, yellow or black-and-white over the picture, the subtitles left as they are. */
  colorFilter: ColorFilter;
  /** Brightness, color and blur of the background video only. */
  bgVideoFilter: BgVideoFilter;
  /** Screen transitions on the timeline's transition lane (cut at each clip's middle). */
  transitions: TransitionClip[];
  /** Adjustment layers: an effect over everything for a stretch of the song. */
  adjustClips: AdjustClip[];
  /** How the themes' movable elements move on their own instead of staying put. */
  elementMotion: ElementMotion;
  /** Lyrics leave with a matching motion at the end of each line, not only fade. */
  exitMotion: boolean;
  /** 0..1: each line's lyrics sit somewhere else on screen instead of the same place every time. */
  lyricRoam: number;
  /**
   * Auto contrast chosen for each theme; a theme without an entry uses its own
   * default (see theme-contrast.ts).
   */
  themeContrast: Partial<Record<LookPresetId, ThemeContrast>>;
  /**
   * Turns off every leftover vibration: beat pulses and shake, the jolt on
   * flash lines, hand-drawn boil, illustration sway and film gate weave.
   */
  noVibration: boolean;
  /** Lyrics set across or in columns over the whole video; "auto" keeps each theme's own. */
  lyricOrientation: LyricOrientation;
  /** A pane of liquid glass behind each line: clear, frosted, or none. */
  lyricGlass?: "off" | "clear" | "frost";
  /** 0..1: how far each line stands out in 2.5D (a tilted card coming forward, the picture behind softened). */
  lyricDepth?: number;
  /**
   * 0..1: 2.5D parallax camera. The background, the illustrations behind, the
   * lyrics and the illustrations in front drift by different amounts, like
   * layers set at different depths under a slowly moving camera.
   */
  parallax?: number;
  /** Particles over any theme (dust, petals, sparks …); missing or "none" for none. */
  ambientParticles?: AmbientParticles;
  /** Timing curve of the motion styles' entrances; missing or "style" keeps each style's own. */
  motionCurve?: MotionCurveId;
  /** The direction last applied (calm, impact or both by section), shown as picked. */
  direction?: DirectionId;
  /** Motion style of the kinetic lyric engine; missing means the default (smooth reveal). */
  motionStyle?: MotionStyleId;
  /** Background made from the user's colors; missing means the theme's own. */
  kineticBg?: KineticBackground;
  /** When the motion style brings the words in; missing means as they are sung. */
  kineticReveal?: KineticReveal;
  /** Virtual camera: slow drift zoom and a punch on marked words (off with noVibration too). */
  kineticCamera?: boolean;
  /** Faint film grain and vignette over the frame, unless the finish tab already adds them. */
  cinematicBase?: boolean;
  /** Which generated pattern the theme's "pattern" element draws. */
  bgPattern?: BgPattern;
  /** Timeline clips also snap to the analysed beats while dragged. */
  snapToBeats: boolean;
  /** The user's corrections to the song structure found from the lyrics, by block number. */
  sectionKinds: Record<string, "intro" | "verse" | "chorus" | "bridge" | "outro">;
  activePresetId: string;
  collabRelay: boolean;
  fixedMotif: MotifId;
  language: LanguageCode;
  aspectRatio: AspectRatio;
  displayMode: DisplayMode;
  bgColor: string;
  textColor: string;
  accentColor: string;
  secondaryColor: string;
  mainFont: string;
  accentFont: string;
  bpm: number;
  beatReact: number;
  fontScale: number;
  flashInvert: boolean;
  cameraMatchCut: boolean;
  particles: boolean;
  letterbox: boolean;
  nextPreview: boolean;
}

export type AmbientParticleKind =
  "none" | "dust" | "petal" | "snow" | "ember" | "bokeh" | "star" | "cyber" | "bubble" | "heart";

export interface AmbientParticles {
  kind: AmbientParticleKind;
  /** 0..1 how many. */
  amount: number;
  /** Which of the user's colors they take. */
  color: "secondary" | "accent" | "text";
}

/** Entrance curve choices for the motion styles. */
export type MotionCurveId = "style" | "smooth" | "snappy" | "bouncy" | "elastic" | "linear";

/**
 * Overall direction: "calm" (slow parallax, glow, light leaks, particles),
 * "impact" (beat pumping, shake, RGB split, glitch and zoom cuts, graphic
 * frames), "hybrid" (calm verses, impact choruses), or "none".
 */
export type DirectionId = "none" | "calm" | "impact" | "hybrid";

export type FxToggleKey =
  | "introBokeh"
  | "particleBlue"
  | "particleYellow"
  | "particleWhite"
  | "particleBeatDrift"
  | "motifGraphics"
  | "creditTag"
  | "introGuide"
  | "interludeGuide"
  | "ghostWords"
  | "firstWordUnderline"
  | "fxSlice"
  | "fxStretch"
  | "fxDrop"
  | "fxBlur"
  | "fxMirror"
  | "fxImpact";

export type FxToggles = Record<FxToggleKey, boolean>;

export interface SyncSettings {
  /** No lyric appears before this time (instrumental intro). */
  introGateSec: number;
  /** Force-sync a line when pronunciation similarity reaches this (0..1). */
  similarityThreshold: number;
}

export interface SubtitleSettings {
  enabled: boolean;
  font: string;
  /** Sizes in px at 720p; scaled with the canvas height. */
  pronFontSize: number;
  transFontSize: number;
  pronColor: string;
  transColor: string;
  bgBox: boolean;
  /** Gap from the bottom (or top) edge in px at 720p. */
  bottomOffset: number;
  /** Which edge of the frame the subtitles sit on. */
  position: "bottom" | "top";
  /**
   * "bottomOnly": no kinetic lyrics, the subtitle box carries the lyric line
   * itself above its pronunciation and meaning. "kinetic": kinetic lyrics in
   * the frame with pronunciation and meaning below.
   */
  display: SubtitleDisplay;
  /** Lyric row in the bottom-only display: size in px at 720p and color. */
  mainFontSize: number;
  mainColor: string;
}

export type SubtitleDisplay = "bottomOnly" | "kinetic";

/** A screen transition: the picture is covered (or moved) up to the clip's middle and uncovered after it. */
export type TransitionKind =
  | "flash"
  | "dip"
  | "zoom"
  | "whip"
  | "spin"
  | "glitch"
  | "rgb"
  | "pixel"
  | "circle"
  | "diagonal"
  | "bars"
  | "shutter"
  | "ink"
  | "leak"
  | "slide"
  | "blur";

/** Color a covering transition paints with. */
export type TransitionColor = "accent" | "bg" | "white" | "black";

/**
 * How a theme's lyrics keep readable over the background: "color" shifts their
 * color lighter or darker until they read, "outline" adds a contrasting edge,
 * "off" leaves the theme's colors as they are. amount 0..1 (shown as %) is the
 * contrast they are brought up to and the outline's weight; 0.5 is the usual 3:1.
 */
export interface ThemeContrast {
  mode: AutoContrast;
  amount: number;
}

/** How the lyrics keep readable over the background (ThemeContrast.mode). */
export type AutoContrast = "off" | "color" | "outline";

export interface TransitionClip {
  id: string;
  /** Seconds on the song timeline; the cut is halfway. */
  start: number;
  end: number;
  kind: TransitionKind;
  color: TransitionColor;
}

/** An effect laid over a stretch of the song, like an adjustment layer. */
export type AdjustKind =
  | "zoom"
  | "shake"
  | "tilt"
  | "blur"
  | "invert"
  | "mono"
  | "bright"
  | "saturate"
  | "hue"
  | "rgb"
  | "pixel"
  | "mirror"
  | "vhs"
  | "beatFlash"
  | "beatPump"
  | "beatImpact"
  | "graphicPack";

export interface AdjustClip {
  id: string;
  start: number;
  end: number;
  kind: AdjustKind;
  /** Strength 0..1. */
  amount: number;
  /** Seconds the effect takes to come in and go out. */
  fade: number;
  /** Beat pumping and impact: also lay the graphic layer (UI frame, speed lines, halftone) at this strength, 0..1. */
  graphics?: number;
}

/**
 * How the themes' movable elements behave over time: "still" stays where it
 * was put, "drift" floats slowly, "hop" moves to a new place each line,
 * "draw" is drawn on each line, "organic" does all of these together.
 */
export type ElementMotionMode = "still" | "drift" | "hop" | "draw" | "organic";

export interface ElementMotion {
  mode: ElementMotionMode;
  /** 0..1. */
  amount: number;
}

/** Beats found in the song (beat markers on the timeline). */
export interface BeatGrid {
  bpm: number;
  /** Beat times in seconds, in order. */
  times: number[];
  /** Index (0..3) of the first beat that starts a bar. */
  downbeat: number;
}

/** A moving background, uploaded or picked from the free stock videos; decoded in the browser. */
export interface VideoAsset {
  fileName: string;
  objectUrl: string;
  width: number;
  height: number;
  duration: number;
  /** Where a stock video came from, shown as its credit. */
  stock?: { id: string; title: string; pageUrl: string };
}

export interface Project {
  audio: AudioSource;
  images: IllustrationAssets;
  /** Extra pictures (props); like the images they last for the page session only. */
  props: PropAsset[];
  /** Moving background drawn in place of the background picture; page session only. */
  bgVideo: VideoAsset | null;
  /** Beats found in the song, or null before the analysis runs. */
  beats: BeatGrid | null;
  /** Song length in seconds; falls back to a default until audio is loaded. */
  duration: number;
  lyricsText: string;
  /** The lyrics box is folded to a summary once the lyrics are entered. */
  lyricsCollapsed: boolean;
  lines: LyricLine[];
  style: StyleSettings;
  fx: FxToggles;
  sync: SyncSettings;
  subtitles: SubtitleSettings;
}
