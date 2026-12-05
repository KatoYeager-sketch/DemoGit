const MONITOR_CONFIG = {
  FPS_MODES: { LOW: 30, SUPER: 15 },
  DEFAULT_FPS_MODE: "DEFAULT",
  DEFAULT_CUSTOM: 45,
  CUSTOM_MIN: 5,
  CUSTOM_MAX: 240,
  RESTORE_FPS: 60,
  FPS_SAMPLE: 0.5,
  RAM_LEVELS: { L1: 1800, L2: 2400, L3: 3200 },
  DEFAULT_LEVEL: "L3",
  CLEAN: { WINDOW: 8, MAX_WINDOW: 30, COOLDOWN: 30 },
  LOW: {
    BUDGET: 500,
    FAINT: 0.3,
    FAINT_RADIUS: 150,
    INCLUDE_PLAYERS: true,
    INCLUDE_SELF: false,
    ENFORCE_SECONDS: 10
  }
};

const SHADER_CONFIG = {
  SKILL_RADIUS: 85,
  LIGHT_CAP: 0.65,
  LAMP_CAP: 2.6,
  STARS: { Combat: 2000, 1: 2500, 2: 3800, 3: 5000 },
  SUNSET: {
    Combat: { hold: 60, fade: 20, rays: 0.04, glare: 0.04, tint: 0.12, atm: 0.2 },
    1: { hold: 90, fade: 20, rays: 0.09, glare: 0.08, tint: 0.2, atm: 0.35 },
    2: { hold: 150, fade: 20, rays: 0.13, glare: 0.12, tint: 0.3, atm: 0.5 },
    3: { hold: 210, fade: 20, rays: 0.17, glare: 0.15, tint: 0.4, atm: 0.65 }
  }
};

const SHADER_PRESETS = {
  Combat: {
    bright: 1.95, exposure: 0.02, sat: 0.26, contrast: 0.12,
    bloom: 0.18, bloomSize: 20, bloomThr: 1.35, rays: 0.03, raysSpread: 0.7,
    tint: [255, 250, 243], warm: [255, 236, 206], warmMix: 0.14,
    sunGold: [255, 218, 140], sunMix: 0.12, glare: 0.02,
    ambient: [128, 134, 150], ambMix: 0.2,
    atmDensity: 0.18, atmOffset: 0.14, atmHaze: 0.85, shadowSoft: 0.22,
    envDiff: 0.78, envSpec: 0.62, dof: false, autoFog: false
  },
  1: {
    bright: 2.05, exposure: 0.0, sat: 0.14, contrast: 0.08,
    bloom: 0.16, bloomSize: 22, bloomThr: 1.34, rays: 0.04, raysSpread: 0.72,
    tint: [255, 248, 236], warm: [255, 230, 184], warmMix: 0.16,
    sunGold: [255, 214, 128], sunMix: 0.14, glare: 0.03,
    ambient: [118, 120, 130], ambMix: 0.18,
    atmDensity: 0.28, atmOffset: 0.2, atmHaze: 1.35, shadowSoft: 0.32,
    envDiff: 0.6, envSpec: 0.5, dof: false, autoFog: true
  },
  2: {
    bright: 2.08, exposure: 0.0, sat: 0.18, contrast: 0.1,
    bloom: 0.16, bloomSize: 24, bloomThr: 1.36, rays: 0.05, raysSpread: 0.76,
    tint: [255, 248, 234], warm: [255, 226, 174], warmMix: 0.18,
    sunGold: [255, 210, 116], sunMix: 0.16, glare: 0.035,
    ambient: [122, 126, 140], ambMix: 0.18,
    atmDensity: 0.3, atmOffset: 0.22, atmHaze: 1.48, shadowSoft: 0.24,
    envDiff: 0.7, envSpec: 0.6, dof: true, autoFog: true
  },
  3: {
    bright: 2.25, exposure: 0.03, sat: 0.22, contrast: 0.13,
    bloom: 0.19, bloomSize: 24, bloomThr: 1.32, rays: 0.07, raysSpread: 0.8,
    tint: [255, 247, 230], warm: [255, 222, 164], warmMix: 0.2,
    sunGold: [255, 205, 108], sunMix: 0.18, glare: 0.045,
    ambient: [128, 132, 146], ambMix: 0.2,
    atmDensity: 0.33, atmOffset: 0.25, atmHaze: 1.65, shadowSoft: 0.18,
    envDiff: 0.8, envSpec: 0.68, dof: true, autoFog: true
  }
};

function createModeSettings(modeName) {
  if (modeName === "Combat") {
    return {
      bright: 0,
      contrast: 0.04,
      vibrance: 0.06,
      skillLight: 1.0,
      skillDetail: 1.1,
      skillRadius: SHADER_CONFIG.SKILL_RADIUS,
      lightCap: SHADER_CONFIG.LIGHT_CAP,
      lampCap: SHADER_CONFIG.LAMP_CAP,
      shadowSoft: SHADER_PRESETS.Combat.shadowSoft,
      atmDensity: SHADER_PRESETS.Combat.atmDensity,
      lock: false,
      features: {
        bloom: true,
        rays: true,
        color: true,
        atmo: true,
        shadows: true,
        tame: true,
        skillLightOn: true,
        skillDetailOn: true
      }
    };
  }
  return {
    bright: 0,
    contrast: 0,
    vibrance: 0,
    scenery: 1,
    shadowSoft: SHADER_PRESETS[1].shadowSoft,
    atmDensity: SHADER_PRESETS[1].atmDensity,
    envReflect: 0.55,
    dofFar: 0.08,
    features: {
      bloom: true,
      rays: true,
      color: true,
      atmo: true,
      shadows: true,
      reflect: true,
      aa: true
    }
  };
}

class KatoHub {
  constructor() {
    this.monitorState = {
      enabled: true,
      render3d: true,
      lowGfx: true,
      level: MONITOR_CONFIG.DEFAULT_LEVEL,
      fpsMode: MONITOR_CONFIG.DEFAULT_FPS_MODE,
      customFps: MONITOR_CONFIG.DEFAULT_CUSTOM,
      levels: { ...MONITOR_CONFIG.RAM_LEVELS },
      counts: { L1: 0, L2: 0, L3: 0 },
      freed: { L1: 0, L2: 0, L3: 0 },
      lastClean: {},
      uiHidden: false,
      fps: 0,
      overSince: null,
      stripped: 0,
      faint: 0,
      parts: 0,
      pending: 0
    };

    this.shaderState = {
      enabled: false,
      mode: "Combat",
      hidden: false,
      future: false,
      lockVals: null,
      Combat: createModeSettings("Combat"),
      Scenery: createModeSettings("Scenery"),
      fps: 0,
      ram: 0,
      skills: 0,
      simStatus: "Ổn định"
    };
  }

  setMonitorFpsMode(mode) {
    this.monitorState.fpsMode = mode;
    return this.getTargetFps();
  }

  getTargetFps() {
    const s = this.monitorState;
    if (!s.enabled) return MONITOR_CONFIG.RESTORE_FPS;
    if (s.fpsMode === "DEFAULT") return MONITOR_CONFIG.RESTORE_FPS;
    if (s.fpsMode === "CUSTOM") {
      return Math.min(MONITOR_CONFIG.CUSTOM_MAX, Math.max(MONITOR_CONFIG.CUSTOM_MIN, s.customFps));
    }
    return MONITOR_CONFIG.FPS_MODES[s.fpsMode] || MONITOR_CONFIG.RESTORE_FPS;
  }

  setRamLevel(key, mb) {
    if (!["L1", "L2", "L3"].includes(key)) return;
    this.monitorState.levels[key] = Math.min(64000, Math.max(200, Math.floor(mb)));
  }

  resetMonitor() {
    this.monitorState = {
      enabled: true,
      render3d: true,
      lowGfx: true,
      level: MONITOR_CONFIG.DEFAULT_LEVEL,
      fpsMode: MONITOR_CONFIG.DEFAULT_FPS_MODE,
      customFps: MONITOR_CONFIG.DEFAULT_CUSTOM,
      levels: { ...MONITOR_CONFIG.RAM_LEVELS },
      counts: { L1: 0, L2: 0, L3: 0 },
      freed: { L1: 0, L2: 0, L3: 0 },
      lastClean: {},
      uiHidden: false,
      fps: 0,
      overSince: null,
      stripped: 0,
      faint: 0,
      parts: 0,
      pending: 0
    };
  }

  setShaderEnabled(on) {
    this.shaderState.enabled = Boolean(on);
    if (!this.shaderState.enabled) {
      this.shaderState.lockVals = null;
    }
  }

  setShaderMode(mode) {
    if (mode !== "Combat" && mode !== "Scenery") return;
    if (this.shaderState.mode !== mode) {
      this.shaderState.lockVals = null;
    }
    this.shaderState.mode = mode;
  }

  updateShaderField(mode, field, value, lo, hi, dec = 2) {
    const cfg = this.shaderState[mode];
    if (!cfg || !(field in cfg)) return;
    const factor = 10 ** dec;
    const clamped = Math.min(hi, Math.max(lo, Math.floor(Number(value) * factor + 0.5) / factor));
    cfg[field] = clamped;
    if (field === "bright" && mode === "Combat") {
      this.shaderState.lockVals = null;
    }
  }

  toggleShaderFeature(mode, key) {
    const cfg = this.shaderState[mode];
    if (!cfg || !cfg.features || !(key in cfg.features)) return;
    cfg.features[key] = !cfg.features[key];
  }

  resetShaderMode(mode = this.shaderState.mode) {
    if (mode !== "Combat" && mode !== "Scenery") return;
    this.shaderState[mode] = createModeSettings(mode);
    this.shaderState.lockVals = null;
  }

  exportConfig() {
    return JSON.stringify({
      monitorConfig: MONITOR_CONFIG,
      shaderConfig: SHADER_CONFIG,
      shaderPresets: SHADER_PRESETS,
      monitorState: this.monitorState,
      shaderState: this.shaderState
    }, null, 2);
  }

  importConfig(jsonText) {
    const data = JSON.parse(jsonText);
    if (data.monitorState) Object.assign(this.monitorState, data.monitorState);
    if (data.shaderState) Object.assign(this.shaderState, data.shaderState);
  }
}

const katoHub = new KatoHub();

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    MONITOR_CONFIG,
    SHADER_CONFIG,
    SHADER_PRESETS,
    createModeSettings,
    KatoHub,
    katoHub
  };
}