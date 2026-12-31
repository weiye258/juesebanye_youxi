// ============================================================
// ActorEngine — 演员台表演引擎（阶段一：状态机 + 过渡 + 叠加层 + 表情/视线/口型）
//
// 设计要点：
//  1. 不走 AnimationMixer 的多 action 权重叠加（three 的权重是按累计权重归一化的，做不出“只盖上半身”的骨骼遮罩），
//     改为自己采样 AnimationClip → 逐帧合成姿态 → 写回 three-vrm 的归一化骨骼。
//  2. 底姿势状态（站立/坐/抱臂…）是持续状态，各自带循环片段或程序化站姿；
//     切换状态时先把当前最终姿态拍快照，再在 transitionMs 内从快照平滑过渡到新状态（不跳变）。
//  3. 叠加动作（挥手/点头/鞠躬…）带骨骼遮罩（头颈 / 手臂 / 上半身 / 全身），叠在当前底姿势上播，播完淡出回落，
//     不会把底姿势（如坐姿）重置回站立。
//  4. 常驻程序化微动作：呼吸、重心晃动、头部微动、说话体态；
//     表情（happy/angry/sad/relaxed/surprised）、自动眨眼、视线（眼 + 头颈上身分配 + 微眼跳）、口型（声量 → 多口型交替）。
//  5. 所有参数可通过 setConfig / defineStates / defineActions 覆盖，不在引擎内部散落硬编码常量。
// ============================================================
import * as THREE from '../../vendor/vrm/three.module.min.js';
import { GLTFLoader } from '../../vendor/vrm/loaders/GLTFLoader.st.js';
import { VRMAnimationLoaderPlugin, createVRMAnimationClip } from '../../vendor/vrm/three-vrm-animation.st.js';

const DEG = Math.PI / 180;

// 标准 humanoid 骨骼名（VRM 规范命名，three-vrm 归一化骨骼用同一套键）
export const HUMAN_BONES = [
  'hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'jaw', 'leftEye', 'rightEye',
  'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand',
  'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'leftToes',
  'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'rightToes',
  'leftThumbMetacarpal', 'leftThumbProximal', 'leftThumbIntermediate', 'leftThumbDistal',
  'leftIndexProximal', 'leftIndexIntermediate', 'leftIndexDistal',
  'leftMiddleProximal', 'leftMiddleIntermediate', 'leftMiddleDistal',
  'leftRingProximal', 'leftRingIntermediate', 'leftRingDistal',
  'leftLittleProximal', 'leftLittleIntermediate', 'leftLittleDistal',
  'rightThumbMetacarpal', 'rightThumbProximal', 'rightThumbIntermediate', 'rightThumbDistal',
  'rightIndexProximal', 'rightIndexIntermediate', 'rightIndexDistal',
  'rightMiddleProximal', 'rightMiddleIntermediate', 'rightMiddleDistal',
  'rightRingProximal', 'rightRingIntermediate', 'rightRingDistal',
  'rightLittleProximal', 'rightLittleIntermediate', 'rightLittleDistal'
];

export const EMOTION_PRESETS = ['happy', 'angry', 'sad', 'relaxed', 'surprised'];

// 多模型通用的站立基准（poses.json 没取到「站立」时兜底）
const DEFAULT_STAND_POSE = {
  leftUpperArm: [0, 0, -70], rightUpperArm: [0, 0, 70],
  leftLowerArm: [0, -12, 0], rightLowerArm: [0, 12, 0],
  leftHand: [0, 0, -8], rightHand: [0, 0, 8],
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// 预分配的姿态缓冲：每个骨骼一个 Quaternion + Vector3
class Pose {
  constructor(bones) {
    this.q = {}; this.p = {};
    for (const b of bones) {
      this.q[b] = new THREE.Quaternion();
      this.p[b] = new THREE.Vector3();
    }
  }
  reset(rest) {
    for (const b in this.q) {
      this.q[b].copy(rest[b].q);
      this.p[b].copy(rest[b].p);
    }
  }
  copyFrom(o) {
    for (const b in this.q) {
      this.q[b].copy(o.q[b]);
      this.p[b].copy(o.p[b]);
    }
  }
  static blend(from, to, out, t, rest) {
    for (const b in out.q) {
      out.q[b].copy(from ? from.q[b] : rest[b].q).slerp(to.q[b], t);
      out.p[b].copy(from ? from.p[b] : rest[b].p).lerp(to.p[b], t);
    }
  }
}

// 从 AnimationClip 建采样器：只保留归一化 humanoid 骨骼的 quaternion / position 轨道（表情/视线轨道不进骨骼层）
export class ClipSampler {
  constructor(clip, boneByNodeName) {
    this.name = (clip && clip.name) || '';
    this.duration = 0;
    this.tracks = [];
    this.bones = new Set();
    this.posBones = new Set();
    if (!clip || !clip.tracks) return;
    for (const tr of clip.tracks) {
      const dot = tr.name.lastIndexOf('.');
      if (dot < 0) continue;
      const nodeName = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1);
      const bone = boneByNodeName.get(nodeName);
      if (!bone) continue;
      if (prop !== 'quaternion' && prop !== 'position') continue;
      let interp;
      try { interp = tr.createInterpolant(); } catch (e) { continue; }
      for (const t of (tr.times || [])) {
        if (Number.isFinite(t) && t > this.duration) this.duration = t;
      }
      this.tracks.push({ bone, kind: prop === 'quaternion' ? 'q' : 'p', interp, frames: tr.times ? tr.times.length : 0 });
      this.bones.add(bone);
      if (prop === 'position') this.posBones.add(bone);
    }
    if (!this.duration) this.duration = clip.duration || 0.001;
    this.duration = Math.max(this.duration, 0.001);
  }
  sample(t, pose) {
    const tt = clamp(t, 0, this.duration);
    for (const tr of this.tracks) {
      let buf;
      try { buf = tr.interp.evaluate(tt); } catch (e) { continue; }
      if (!buf) continue;
      if (tr.kind === 'q') pose.q[tr.bone].fromArray(buf);
      else pose.p[tr.bone].fromArray(buf);
    }
  }
}

// 加载一条 VRMA 为 AnimationClip（轨道名对应归一化骨骼节点名；归一化缩放由 createVRMAnimationClip 处理）
export function loadVRMAClip(url, vrm, loader) {
  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => {
      try {
        const anims = gltf.userData && gltf.userData.vrmAnimations;
        const vrma = anims && anims[0];
        if (!vrma) { reject(new Error('不是有效的 VRMA：' + url)); return; }
        const clip = createVRMAnimationClip(vrma, vrm);
        clip.name = String(url).split('/').pop();
        resolve(clip);
      } catch (e) { reject(e); }
    }, undefined, () => reject(new Error('VRMA 加载失败：' + url)));
  });
}

export function createVRMALoader() {
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMAnimationLoaderPlugin(parser));
  return loader;
}

function swapLeftRight(bone) {
  if (bone.startsWith('left')) return 'right' + bone.slice(4);
  if (bone.startsWith('right')) return 'left' + bone.slice(5);
  return bone;
}

export class ActorEngine {
  constructor(vrm, opts = {}) {
    this.vrm = vrm;
    this.cfg = Object.assign({
      transitionMs: 380,      // 底姿势状态切换默认过渡（ms）
      breath: 1,              // 呼吸强度倍数
      sway: 1,                // 重心晃动强度倍数
      idleHead: 1,            // 待机头部微动倍数
      gaze: 1,                // 视线/头颈跟随强度（0~1.5）
      blink: true,            // 自动眨眼
      blinkMin: 2.2, blinkMax: 5.2,   // 眨眼间隔（秒）
      lipSync: true,          // 口型
      emotionFadeMs: 260,     // 表情淡入淡出
      emotionHoldSec: 0,      // >0 时表情自动回落
      speakingGesture: 1,     // 说话体态幅度倍数
      ...opts,
    }, opts);
    this.time = 0;

    // 骨骼 / 遮罩
    this.bones = [];
    this.nodes = {};
    this.rest = {};
    this.boneOfNode = new Map();
    this._initRig();

    // 姿态缓冲
    this._poseBase = new Pose(this.bones);
    this._poseOut = new Pose(this.bones);
    this._snapshot = new Pose(this.bones);
    this._lastPose = new Pose(this.bones);
    this._ovPose = new Pose(this.bones);
    this._lastPose.reset(this.rest);

    // 底姿势状态
    this.states = {};
    this._current = null;
    this._stateReq = 0;
    this._snapT = 0; this._snapDur = 0;
    this._needSpringReset = false;
    this.standPose = opts.standPose || DEFAULT_STAND_POSE;

    // 动作 / 采样器缓存
    this.actions = {};
    this._samplers = new Map();
    this._samplerLoading = new Map();
    this._vrmLoader = createVRMALoader();
    this.loader = opts.loader || this._vrmLoader;
    this.overlays = [];
    this._ovReq = {};

    // 表情
    this._exprNames = new Set();
    try {
      const em = this.vrm.expressionManager;
      if (em && em.expressionMap) for (const k of Object.keys(em.expressionMap)) this._exprNames.add(k);
    } catch (e) {}
    this._emotionCur = {}; this._emotionTarget = {}; this._emotionWritten = {};
    for (const k of EMOTION_PRESETS) { this._emotionCur[k] = 0; this._emotionTarget[k] = 0; this._emotionWritten[k] = false; }
    this._emotionFadeMs = this.cfg.emotionFadeMs;
    this._emotionHold = 0;

    // 眨眼
    this._blinkValue = 0; this._blinkState = 0; this._blinkTimer = 1.2 + Math.random() * 1.5;

    // 视线
    this.gazeEnabled = opts.gazeEnabled !== false;
    this._gazeTarget = { x: 0, y: 0 };
    this._gazeSmooth = { x: 0, y: 0 };
    this._gazeInited = false;
    this._gazeApplied = { x: 0, y: 0 };
    this._sac = { x: 0, y: 0, tx: 0, ty: 0, timer: 0.6 };

    // 口型 / 说话
    this.speaking = false;
    this.voiceLevel = 0;
    this._mouthOpen = 0;
    this._speechPose = 0;
    this._visemeWritten = { aa: false, ih: false, ou: false, ee: false, oh: false };

    // 临时对象
    this._e = new THREE.Euler();
    this._dq = new THREE.Quaternion();
    this._qy = new THREE.Quaternion();
    this._qx = new THREE.Quaternion();
    this._mq = new THREE.Quaternion();
    this._axisY = new THREE.Vector3(0, 1, 0);
    this._axisX = new THREE.Vector3(1, 0, 0);
  }

  /* ================= 初始化 ================= */
  _initRig() {
    const hm = this.vrm.humanoid;
    // VRM 0.x 的归一化骨骼局部坐标系与 VRMA 作者约定相差绕 Y 180°：
    // createVRMAnimationClip 对 VRM0 会把四元数 x/z 取反；程序化姿势（poses.json 的角度）要手动做同样修正
    this._isVrm0 = !!(this.vrm.meta && String(this.vrm.meta.metaVersion) === '0');
    for (const name of HUMAN_BONES) {
      let node = null;
      try { node = hm.getNormalizedBoneNode(name); } catch (e) {}
      if (!node) continue;
      this.bones.push(name);
      this.nodes[name] = node;
      this.rest[name] = { q: node.quaternion.clone(), p: node.position.clone() };
      this.boneOfNode.set(node.name, name);
    }
    this.masks = this._buildMasks();
  }

  _buildMasks() {
    const bones = this.bones;
    const armOf = (side) => bones.filter(b => new RegExp('^' + side + '(Shoulder|UpperArm|LowerArm|Hand|Thumb|Index|Middle|Ring|Little)').test(b));
    const armL = armOf('left'), armR = armOf('right');
    const head = ['neck', 'head'].filter(b => bones.includes(b));
    const spine = ['spine', 'chest', 'upperChest'].filter(b => bones.includes(b));
    const torso = [...spine, ...head];
    return {
      full: new Set(bones),
      upper: new Set([...torso, ...armL, ...armR]),
      torso: new Set(torso),
      head: new Set(head),
      headOnly: new Set(['head'].filter(b => bones.includes(b))),
      arms: new Set([...armL, ...armR]),
      leftArm: new Set(armL),
      rightArm: new Set(armR),
    };
  }

  /* ================= 配置 / 注册 ================= */
  setConfig(patch) {
    if (!patch) return;
    if (patch.standPose) this.standPose = patch.standPose;
    Object.assign(this.cfg, patch);
    if (patch.gazeEnabled !== undefined) this.gazeEnabled = !!patch.gazeEnabled;
    if (patch.blink !== undefined) this.cfg.blink = !!patch.blink;
  }

  setStandPose(bonesDeg) {
    if (bonesDeg && Object.keys(bonesDeg).length) this.standPose = bonesDeg;
  }

  defineStates(defs) {
    for (const [id, def] of Object.entries(defs || {})) {
      this.states[id] = Object.assign({ id, type: def.clip ? 'clip' : 'procedural', loop: true, speed: 1, breath: 1, sway: 1 }, def);
    }
  }

  defineActions(defs) {
    for (const [id, def] of Object.entries(defs || {})) {
      this.actions[id] = Object.assign({ id, mask: 'upper', group: 'body', loop: false, speed: 1, fadeIn: 180, fadeOut: 260, mirror: false }, def);
    }
  }

  _getSampler(url) {
    if (this._samplers.has(url)) return Promise.resolve(this._samplers.get(url));
    if (this._samplerLoading.has(url)) return this._samplerLoading.get(url);
    const p = loadVRMAClip(url, this.vrm, this.loader).then((clip) => {
      const sampler = new ClipSampler(clip, this.boneOfNode);
      if (!sampler.tracks.length) throw new Error('片段没有可用的骨骼轨道：' + url);
      this._samplers.set(url, sampler);
      this._samplerLoading.delete(url);
      return sampler;
    }).catch((err) => { this._samplerLoading.delete(url); throw err; });
    this._samplerLoading.set(url, p);
    return p;
  }

  /* ================= 底姿势状态 ================= */
  async setBaseState(id, opts = {}) {
    const st = this.states[id];
    if (!st) throw new Error('未知底姿势状态：' + id);
    const req = ++this._stateReq;
    let sampler = null;
    if (st.type === 'clip' && st.clip) sampler = await this._getSampler(st.clip);
    if (req !== this._stateReq) return false;   // 加载期间又切了别的状态：以最新请求为准

    if (this._current) {
      // 拍当前最终姿态（含叠加层与微动作）做过渡起点
      this._snapshot.copyFrom(this._lastPose);
      this._snapT = 0;
      this._snapDur = Math.max(0, (opts.transitionMs !== undefined ? Number(opts.transitionMs) : this.cfg.transitionMs) / 1000);
    } else {
      this._snapT = 0; this._snapDur = 0;
    }
    this._current = {
      id, state: st, sampler,
      time: Number(st.startAt) || 0,
      speed: Number(st.speed) || 1,
    };
    this._needSpringReset = true;
    return true;
  }

  get currentStateId() { return this._current ? this._current.id : null; }

  /* ================= 叠加动作 ================= */
  async playOverlay(id, options = {}) {
    const def = typeof id === 'string' ? this.actions[id] : id;
    if (!def) throw new Error('未注册的叠加动作：' + id);
    const key = def.id || def.label || def.clip || 'overlay';
    const req = (this._ovReq[key] || 0) + 1;
    this._ovReq[key] = req;
    const sampler = await this._getSampler(def.clip);
    if (this._ovReq[key] !== req) return null;   // 同一动作被连续触发：只保留最后一次

    const maskName = options.mask || def.mask || 'upper';
    const mask = this.masks[maskName] || this.masks.upper;
    const dur = sampler.duration || 0.001;
    const from = clamp(options.from !== undefined ? Number(options.from) : Number(def.from || 0), 0, Math.max(0, dur - 0.02));
    const to = clamp(options.to !== undefined ? Number(options.to) : Number(def.to || dur), from + 0.01, dur);
    const group = options.group || def.group || ((maskName === 'head' || maskName === 'headOnly') ? 'head' : 'body');

    // 同组旧层淡出（新动作从底姿势淡入，旧动作同时淡出，交接顺滑不跳）
    for (const e of this.overlays) {
      if (e.group === group && e.state !== 'out') e.state = 'out';
    }

    const entry = {
      id: key, label: def.label || key, def, sampler, mask, maskName,
      mirror: !!(options.mirror !== undefined ? options.mirror : def.mirror),
      lockRoot: !!(options.lockRoot !== undefined ? options.lockRoot : def.lockRoot),
      group,
      loop: !!(options.loop !== undefined ? options.loop : def.loop),
      speed: Math.max(0.1, Number(options.speed !== undefined ? options.speed : def.speed) || 1),
      from, to,
      fadeIn: Math.max(1, Number(options.fadeIn !== undefined ? options.fadeIn : def.fadeIn) || 180),
      fadeOut: Math.max(1, Number(options.fadeOut !== undefined ? options.fadeOut : def.fadeOut) || 260),
      gain: clamp(options.weight !== undefined ? Number(options.weight) : 1, 0, 1),
      weight: 0,
      state: 'in',
      time: options.startAt !== undefined ? clamp(Number(options.startAt), from, to) : from,
      onDone: typeof options.onDone === 'function' ? options.onDone : null,
      _done: false,
    };
    this.overlays.push(entry);
    return entry;
  }

  stopOverlay(target, fadeOutMs) {
    for (const e of [...this.overlays]) {
      if (e === target || e.id === target || e.group === target) {
        if (e.state !== 'out') {
          e.state = 'out';
          if (fadeOutMs !== undefined) e.fadeOut = Math.max(1, Number(fadeOutMs) || e.fadeOut);
        }
      }
    }
  }

  stopAllOverlays(fadeOutMs) {
    for (const e of this.overlays) {
      if (e.state !== 'out') { e.state = 'out'; if (fadeOutMs !== undefined) e.fadeOut = Math.max(1, Number(fadeOutMs) || e.fadeOut); }
    }
  }

  // 非循环叠加层播到结尾时调用：def.thenState 指定的底姿势立即就位（如「坐下」→ 坐姿），叠加层淡出期间衔接无缝
  _onOverlayEnd(e) {
    if (e.def && e.def.thenState && !e._thenDone) {
      e._thenDone = true;
      try { this.setBaseState(e.def.thenState, { transitionMs: 0 }).catch(() => {}); } catch (err) {}
    }
  }

  _updateOverlays(dt, pose) {
    const list = this.overlays;
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i];
      // 权重推进
      if (e.state === 'in') {
        e.weight += (dt * 1000) / e.fadeIn;
        if (e.weight >= 1) { e.weight = 1; e.state = 'hold'; }
      } else if (e.state === 'hold') {
        if (!e.loop && e.time >= e.to - 1e-4) { e.state = 'out'; this._onOverlayEnd(e); }
      } else if (e.state === 'out') {
        e.weight -= (dt * 1000) / e.fadeOut;
        if (e.weight <= 0) {
          list.splice(i, 1);
          if (e.onDone && !e._done) { e._done = true; try { e.onDone(e); } catch (err) {} }
          continue;
        }
      }
      // 时间推进（淡出期间继续走，非循环片段停在末帧）
      e.time += dt * e.speed;
      const span = Math.max(1e-3, e.to - e.from);
      let local;
      if (e.loop) local = e.from + ((((e.time - e.from) % span) + span) % span);
      else { local = Math.min(e.time, e.to); if (e.state === 'hold' && local >= e.to - 1e-4) { e.state = 'out'; this._onOverlayEnd(e); } }

      const w = smooth(e.weight) * e.gain;
      if (w <= 0.0005) continue;

      // 采样到临时姿态（只覆盖遮罩内的骨骼）
      e.sampler.sample(local, this._ovPose);
      for (const bone of e.sampler.bones) {
        if (!e.mask.has(bone)) continue;
        if (e.mirror) {
          const dst = swapLeftRight(bone);
          const dq = pose.q[dst];
          if (!dq) continue;
          const q = this._ovPose.q[bone];
          this._mq.set(q.x, -q.y, -q.z, q.w);
          dq.slerp(this._mq, w);
          if (e.sampler.posBones.has(bone) && dst === 'hips') {
            pose.p.hips.x += (-this._ovPose.p.hips.x - pose.p.hips.x) * w; // 镜像只翻 x（极少数全身叠加用到）
          }
        } else {
          const dq = pose.q[bone];
          if (!dq) continue;
          dq.slerp(this._ovPose.q[bone], w);
          if (e.sampler.posBones.has(bone) && (bone === 'hips')) {
            const src = this._ovPose.p.hips;
            // 垂直方向始终跟随片段（下蹲 / 起跳）；水平方向 lockRoot=true 时锁原位，防止走路/舞蹈片段把角色带离舞台中心
            pose.p.hips.y += (src.y - pose.p.hips.y) * w;
            if (!e.lockRoot) {
              pose.p.hips.x += (src.x - pose.p.hips.x) * w;
              pose.p.hips.z += (src.z - pose.p.hips.z) * w;
            }
          }
        }
      }
    }
  }

  /* ================= 程序化微动作 ================= */
  _applyAdditive(pose) {
    const t = this.time;
    const c = this.cfg;
    const b = (c.breath ?? 1);
    const s = (c.sway ?? 1);
    const h = (c.idleHead ?? 1);
    const add = (bone, ex, ey, ez) => {
      const q = pose.q[bone];
      if (!q) return;
      this._e.set(ex * DEG, ey * DEG, ez * DEG, 'XYZ');
      this._dq.setFromEuler(this._e);
      q.multiply(this._dq);
    };

    // 呼吸：胸/脊柱起伏 + 手臂轻微摆动
    if (b) {
      const ph = t * (Math.PI * 2 / 3.8);
      add('spine', Math.sin(ph + 0.4) * 0.7 * b, 0, 0);
      add('chest', Math.sin(ph) * 1.5 * b, 0, 0);
      add('upperChest', Math.sin(ph + 0.2) * 0.5 * b, 0, 0);
      for (const side of ['left', 'right']) {
        add(side + 'UpperArm', Math.sin(ph + 1.8) * 1.6 * b, 0, 0);
        add(side + 'LowerArm', Math.sin(ph + 1.2) * 1.4 * b, 0, 0);
      }
    }
    // 重心晃动（慢周期，约 7.6s）
    if (s) {
      const p2 = t * (Math.PI * 2 / 7.6);
      add('hips', 0, Math.sin(p2 * 0.7 + 0.8) * 0.6 * s, Math.sin(p2) * 0.9 * s);
      add('spine', 0, 0, Math.sin(p2 + 0.3) * 0.5 * s);
      add('head', 0, 0, Math.sin(p2 * 0.5 + 0.4) * 0.4 * s);
    }
    // 待机头部微动
    if (h) {
      add('neck', 0, Math.sin(t * 0.42) * 1.2 * h, 0);
      add('head', Math.sin(t * 0.27 + 1.1) * 0.9 * h, Math.sin(t * 0.31 + 0.6) * 1.5 * h, Math.sin(t * 0.23 + 2.0) * 0.5 * h);
    }
    // 说话体态：轻微点头 + 手臂随语气轻抬
    const sp = this._speechPose * (c.speakingGesture ?? 1);
    if (sp > 0.001) {
      add('head', Math.sin(t * Math.PI * 2 * 1.7) * 0.9 * sp, Math.sin(t * Math.PI * 2 * 0.55) * 1.2 * sp, 0);
      add('leftUpperArm', Math.sin(t * Math.PI * 2 * 0.8) * 1.5 * sp, 0, 0);
      add('rightUpperArm', Math.sin(t * Math.PI * 2 * 0.8 + 1.3) * 1.5 * sp, 0, 0);
    }
  }

  /* ================= 视线：目标 → 眼珠 + 头/颈/上身分配 ================= */
  setGaze(x, y) {
    this._gazeTarget.x = clamp(Number(x) || 0, -1.5, 1.5);
    this._gazeTarget.y = clamp(Number(y) || 0, -1.5, 1.5);
  }
  setGazeEnabled(on) { this.gazeEnabled = !!on; }

  _applyGaze(pose, dt) {
    const level = Math.max(0, Number(this.cfg.gaze) || 0);
    const tx = this.gazeEnabled ? this._gazeTarget.x * 0.72 * level : 0;
    const ty = this.gazeEnabled ? this._gazeTarget.y * 0.72 * level : 0;
    const k = 1 - Math.exp(-dt * 9);
    if (!this._gazeInited) { this._gazeSmooth.x = tx; this._gazeSmooth.y = ty; this._gazeInited = true; }
    this._gazeSmooth.x += (tx - this._gazeSmooth.x) * k;
    this._gazeSmooth.y += (ty - this._gazeSmooth.y) * k;

    // 微眼跳：眼神不“死”
    const sc = this._sac;
    sc.timer -= dt;
    if (sc.timer <= 0) {
      sc.timer = 0.8 + Math.random() * 1.6;
      sc.tx = (Math.random() * 2 - 1) * 0.10;
      sc.ty = (Math.random() * 2 - 1) * 0.05;
    }
    const ks = 1 - Math.exp(-dt * 14);
    sc.x += (sc.tx - sc.x) * ks; sc.y += (sc.ty - sc.y) * ks;

    const gx = clamp(this._gazeSmooth.x + sc.x, -1.15, 1.15);
    const gy = clamp(this._gazeSmooth.y + sc.y, -1.15, 1.15);
    this._gazeApplied = { x: gx, y: gy };
    if (level <= 0.0001) return;

    // [骨骼, 左右系数, 上下系数, 固定抬头修正(rad)]
    const parts = [['upperChest', 0.06, 0.02, 0], ['neck', 0.14, 0.045, 0.02], ['head', 0.30, 0.11, 0.07]];
    for (const [name, yawK, pitchK, upFix] of parts) {
      const q = pose.q[name];
      if (!q) continue;
      const yaw = gx * yawK;
      const pitch = -gy * pitchK + upFix * Math.min(1, level);
      if (Math.abs(yaw) < 1e-5 && Math.abs(pitch) < 1e-5) continue;
      this._qy.setFromAxisAngle(this._axisY, yaw);
      this._qx.setFromAxisAngle(this._axisX, pitch);
      // q = Ry(yaw) * Rx(pitch) * base（premultiply：先 X 后 Y）→ 无 roll，头不侧歪
      q.premultiply(this._qx);
      q.premultiply(this._qy);
    }
  }

  _updateLookAt() {
    if (!this.vrm || !this.vrm.lookAt) return;
    try {
      const la = this.vrm.lookAt;
      const ga = this._gazeApplied || { x: 0, y: 0 };
      const level = Math.max(0, Number(this.cfg.gaze) || 0);
      if (typeof la.yaw === 'number' && typeof la.pitch === 'number') {
        la.yaw = ga.x * 28 * Math.min(1, level);
        la.pitch = -ga.y * 22 * Math.min(1, level);
        return;
      }
      const target = la.target;
      if (target) {
        target.position.set(ga.x * 2, 1.0 - ga.y * 1.5, 5);
        if (typeof target.updateMatrixWorld === 'function') target.updateMatrixWorld();
      }
    } catch (e) {}
  }

  /* ================= 表情 / 眨眼 / 口型 ================= */
  _setExpr(name, value) {
    const em = this.vrm.expressionManager;
    if (!em || !this._exprNames.has(name)) return;
    try { em.setValue(name, clamp(value, 0, 1)); } catch (e) {}
  }

  // name: happy / angry / sad / relaxed / surprised / neutral(或 none/'' 清空)；weight 0~1
  setEmotion(name, weight = 1, opts = {}) {
    const norm = (name === 'neutral' || name === 'none' || name === '' || name == null) ? null : String(name);
    for (const k of EMOTION_PRESETS) {
      this._emotionTarget[k] = (k === norm && this._exprNames.has(k)) ? clamp(Number(weight), 0, 1) : 0;
    }
    this._emotionFadeMs = Math.max(20, Number(opts.fadeMs !== undefined ? opts.fadeMs : this.cfg.emotionFadeMs) || 260);
    const hold = opts.holdSec !== undefined ? Number(opts.holdSec) : Number(this.cfg.emotionHoldSec || 0);
    this._emotionHold = hold > 0 ? hold : 0;
  }

  blinkOnce() { if (this._blinkState === 0) { this._blinkState = 1; this._blinkTimer = 0; } }

  _updateExpressions(dt) {
    if (this._emotionHold > 0) {
      this._emotionHold -= dt;
      if (this._emotionHold <= 0) for (const k of EMOTION_PRESETS) this._emotionTarget[k] = 0;
    }
    const step = dt / Math.max(0.02, this._emotionFadeMs / 1000);
    for (const k of EMOTION_PRESETS) {
      let c = this._emotionCur[k];
      const tgt = this._emotionTarget[k];
      if (c < tgt) c = Math.min(tgt, c + step);
      else if (c > tgt) c = Math.max(tgt, c - step);
      this._emotionCur[k] = c;
      const w = smooth(c);
      if (w > 0.0005 || this._emotionWritten[k]) {
        this._setExpr(k, w);
        this._emotionWritten[k] = w > 0.0005;
      }
    }
  }

  _updateBlink(dt) {
    if (!this._exprNames.has('blink')) return;
    if (!this.cfg.blink) {
      if (this._blinkValue) { this._blinkValue = 0; this._blinkState = 0; this._setExpr('blink', 0); }
      return;
    }
    this._blinkTimer -= dt;
    if (this._blinkState === 0 && this._blinkTimer <= 0) { this._blinkState = 1; this._blinkTimer = 0; }
    const speed = 12;
    switch (this._blinkState) {
      case 1: this._blinkValue += dt * speed; if (this._blinkValue >= 1) { this._blinkValue = 1; this._blinkState = 2; this._blinkTimer = 0.06; } break;
      case 2: this._blinkTimer -= dt; if (this._blinkTimer <= 0) this._blinkState = 3; break;
      case 3: this._blinkValue -= dt * speed; if (this._blinkValue <= 0) {
        this._blinkValue = 0; this._blinkState = 0;
        this._blinkTimer = this.cfg.blinkMin + Math.random() * Math.max(0.1, this.cfg.blinkMax - this.cfg.blinkMin);
      } break;
    }
    this._setExpr('blink', this._blinkValue);
  }

  setSpeaking(on) {
    this.speaking = !!on;
    if (!this.speaking) this.voiceLevel = 0;
  }
  // 实时声量 0~1（TTS 音频分析或模拟语音喂进来）
  setVoiceLevel(v) { this.voiceLevel = clamp(Number(v) || 0, 0, 1); }

  _updateLipSync(dt) {
    const target = (this.speaking && this.cfg.lipSync) ? this.voiceLevel : 0;
    const speed = target > this._mouthOpen ? 26 : 16;
    this._mouthOpen += (target - this._mouthOpen) * (1 - Math.exp(-dt * speed));
    let aa = 0, ih = 0, ou = 0, ee = 0, oh = 0;
    if (this._mouthOpen > 0.01) {
      const t = this.time;
      const flutter = 0.72 + 0.28 * Math.sin(t * 15.0);
      aa = this._mouthOpen * flutter * 0.95;
      ou = this._mouthOpen * 0.36 * Math.max(0, Math.sin(t * 5.3));
      ih = this._mouthOpen * 0.22 * Math.max(0, Math.sin(t * 3.7 + 1.2));
      ee = this._mouthOpen * 0.18 * Math.max(0, Math.sin(t * 6.1 + 2.4));
    }
    const set = (name, val) => {
      if (!this._exprNames.has(name)) return;
      if (val > 0.001 || this._visemeWritten[name]) { this._setExpr(name, val); this._visemeWritten[name] = val > 0.001; }
    };
    set('aa', aa); set('ih', ih); set('ou', ou); set('ee', ee); set('oh', oh);
  }

  /* ================= 每帧更新 ================= */
  update(delta) {
    if (!this.vrm || !this.bones.length) return;
    const dt = clamp(Number(delta) || 0, 0, 0.1);
    this.time += dt;

    const base = this._poseBase;
    base.reset(this.rest);

    // 1) 底姿势状态
    const cur = this._current;
    if (cur) {
      cur.time += dt * cur.speed;
      if (cur.sampler) {
        const dur = cur.sampler.duration;
        const t = (cur.state.loop === false) ? Math.min(cur.time, dur) : (cur.time % dur);
        cur.sampler.sample(t, base);
      } else {
        const deg = cur.state.pose || this.standPose;
        for (const bone of Object.keys(deg)) {
          const q = base.q[bone];
          if (!q) continue;
          const v = deg[bone];
          const arr = Array.isArray(v) ? v : [Number(v && v.x) || 0, Number(v && v.y) || 0, Number(v && v.z) || 0];
          this._e.set((arr[0] || 0) * DEG, (arr[1] || 0) * DEG, (arr[2] || 0) * DEG, 'XYZ');
          q.setFromEuler(this._e);
          if (this._isVrm0) q.set(-q.x, q.y, -q.z, q.w);
        }
      }
    }

    // 2) 叠加动作层（骨骼遮罩）
    this._updateOverlays(dt, base);

    // 3) 程序化微动作
    this._applyAdditive(base);

    // 4) 底姿势过渡：快照 → 新姿态
    let posed = base;
    if (this._snapT < this._snapDur) {
      this._snapT = Math.min(this._snapDur, this._snapT + dt);
      const s = smooth(this._snapDur > 0 ? this._snapT / this._snapDur : 1);
      Pose.blend(this._snapshot, base, this._poseOut, s, this.rest);
      posed = this._poseOut;
    }
    this._lastPose.copyFrom(posed);

    // 5) 视线（头颈上身分配）；说话体态力度平滑
    this._applyGaze(posed, dt);
    const spTarget = (this.speaking && this.cfg.lipSync) ? 1 : 0;
    this._speechPose += (spTarget - this._speechPose) * (1 - Math.exp(-dt * 4));

    // 6) 写回归一化骨骼，交给 vrm.update() 转 raw 骨骼 / 表情 / 视线 / SpringBone
    for (const b of this.bones) {
      const n = this.nodes[b];
      n.quaternion.copy(posed.q[b]);
      n.position.copy(posed.p[b]);
    }

    // 7) 表情 / 眨眼 / 口型
    this._updateExpressions(dt);
    this._updateBlink(dt);
    this._updateLipSync(dt);
    this._updateLookAt();

    try { this.vrm.update(Math.min(delta || dt, 0.05)); } catch (e) {}
    if (this._needSpringReset) { this._needSpringReset = false; this.resetSprings(); }
  }

  resetSprings() {
    try {
      this.vrm.scene.updateMatrixWorld(true);
      if (this.vrm.springBoneManager) this.vrm.springBoneManager.reset();
    } catch (e) {}
  }

  getDebug() {
    const cur = this._current;
    const emo = {};
    for (const k of EMOTION_PRESETS) if (this._emotionCur[k] > 0.005) emo[k] = +this._emotionCur[k].toFixed(2);
    return {
      state: cur ? cur.id : null,
      transition: this._snapDur > 0 ? +clamp(this._snapT / this._snapDur, 0, 1).toFixed(2) : 1,
      overlays: this.overlays.map(e => ({ id: e.id, label: e.label, weight: +e.weight.toFixed(2), time: +e.time.toFixed(2), to: +e.to.toFixed(2), state: e.state, loop: e.loop, group: e.group, mask: e.maskName, mirror: e.mirror })),
      emotions: emo,
      gaze: { x: +this._gazeTarget.x.toFixed(2), y: +this._gazeTarget.y.toFixed(2), sx: +this._gazeApplied.x.toFixed(2), sy: +this._gazeApplied.y.toFixed(2) },
      mouth: +this._mouthOpen.toFixed(2),
      speaking: !!this.speaking,
      blink: +this._blinkValue.toFixed(2),
      time: +this.time.toFixed(2),
    };
  }

  dispose() {
    this.overlays.length = 0;
    this._samplers.clear();
    this._samplerLoading.clear();
    this.vrm = null;
  }
}