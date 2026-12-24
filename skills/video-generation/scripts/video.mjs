#!/usr/bin/env node
/**
 * Inferway video generation helper (Interactions API).
 * Usage: node video.mjs '<json args>'
 * Node 24+ required (built-in fetch).
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const DEFAULT_BASE = 'https://api.inferway.ai/v1';

function loadProvider() {
  let key = process.env.INFERWAY_API_KEY || '';
  let base = process.env.INFERWAY_API_BASE || '';
  try {
    const cfgPath = path.join(os.homedir(), '.cow', 'config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    const prov = (cfg.custom_providers || []).find(p => (p.api_base || '').includes('inferway'));
    if (prov) {
      if (!key && prov.api_key) key = prov.api_key;
      if (!base && prov.api_base) base = prov.api_base;
    }
  } catch (_) { /* ignore */ }
  if (!key) throw new Error('Inferway API key not found (INFERWAY_API_KEY or ~/.cow/config.json custom_providers)');
  return { key, base: (base || DEFAULT_BASE).replace(/\/+$/, '') };
}

function out(obj) { console.log(JSON.stringify(obj, null, 2)); }
function fail(msg, extra) { out({ ok: false, error: msg, ...(extra ? { detail: extra } : {}) }); process.exit(1); }

async function call(prov, body, extraHeaders = {}) {
  const r = await fetch(prov.base + '/interactions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + prov.key, 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body)
  });
  const text = await r.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (_) { /* non json */ }
  return { status: r.status, json, text };
}

async function getModels(prov) {
  const r = await fetch(prov.base + '/models', { headers: { Authorization: 'Bearer ' + prov.key } });
  if (!r.ok) throw new Error('GET /models failed: ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const j = await r.json();
  return j.async_interactions || [];
}

const MODE_ZH = { t2v: '文生', fl2va: '首帧/尾帧', ref2va: '参考图' };

function summarize(m) {
  const cp = m.capability_profile || {};
  const d = cp.duration_seconds || [];
  const dmin = d.length ? Math.min(...d) : null;
  const dmax = d.length ? Math.max(...d) : null;
  const dur = dmin === null ? '' : `${dmin}-${dmax}秒`;
  const price = Number(m.display_price);
  const clamp = s => Math.min(Math.max(s, dmin || s), dmax || s);
  const est = dmin === null ? null : {
    '5s': (price * clamp(5)).toFixed(2),
    '10s': (price * clamp(10)).toFixed(2)
  };
  const modes = cp.modes || [];
  return {
    id: m.product_sku_id,
    name: m.display_name,
    modality: m.modality,
    available: m.available,
    modes,
    modes_display: modes.map(x => MODE_ZH[x] || x).join(' / '),
    duration_seconds: d.length ? { min: dmin, max: dmax } : null,
    resolutions: (cp.sizes || []).map(s => s.join('x')),
    aspect_ratios: cp.aspect_ratios || [],
    price_usd_per_second: m.display_price,
    price_display: `${m.display_price} 美元/秒 · ${dur}`.trim(),
    est_cost_usd: est,
    headline: `${m.display_name} (${m.product_sku_id}) — ${m.display_price} 美元/秒 · ${dur} · ${(cp.sizes || []).map(s => s.join('x')).join('/')} · ${modes.map(x => MODE_ZH[x] || x).join('/')}`,
    billable_unit: m.billable_unit,
    fields: cp.user_fields || [],
    image_inputs: cp.image_inputs || null
  };
}

function outDir(args) {
  const dir = args.out_dir || process.env.VIDEO_OUT_DIR || path.join(process.cwd(), 'videos');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function uploadImage(prov, filePath, purpose) {
  const abs = path.resolve(filePath);
  const buf = fs.readFileSync(abs);
  const ext = path.extname(abs).toLowerCase();
  const ct = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : null;
  if (!ct) throw new Error('Only JPEG/PNG/WebP images are supported: ' + filePath);
  const p = await call(prov, {
    op: 'prepare_upload',
    content_length: buf.length,
    purpose,
    filename: path.basename(abs),
    content_type: ct
  });
  if (p.status !== 200 || !p.json || !p.json.upload_url) throw new Error('prepare_upload failed: ' + p.text.slice(0, 300));
  const url = p.json.upload_url.startsWith('http') ? p.json.upload_url : new URL(prov.base).origin + p.json.upload_url;
  const put = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + prov.key, 'Content-Type': ct },
    body: buf
  });
  const ptxt = await put.text();
  if (!put.ok) throw new Error('upload PUT failed: ' + put.status + ' ' + ptxt.slice(0, 300));
  let pj = null; try { pj = JSON.parse(ptxt); } catch (_) {}
  const id = (pj && pj.upload_id) || p.json.upload_id;
  return { upload_id: id, upload_url: p.json.upload_url, purpose, file: abs, bytes: buf.length, content_type: ct };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const raw = process.argv[2];
  if (!raw) {
    out({
      ok: false,
      usage: 'node video.mjs \'{"action":"models|create|status|wait|download|list|cancel|upload","...":"..."}\'',
      actions: {
        models: '列出可用视频模型、分辨率、时长选项和每秒价格',
        create: '{prompt, model, duration_seconds, aspect_ratio?, width?, height?, seed?, first_frame?, last_frame?, ref_images?, idempotency_key?}',
        status: '{interaction_id}',
        wait: '{interaction_id, max_wait_seconds?}  轮询直到完成（默认 900 秒）',
        download: '{interaction_id, out_dir?, filename?}',
        list: '{limit?}',
        cancel: '{interaction_id}',
        upload: '{file, purpose}'
      }
    });
    return;
  }
  let args;
  try { args = JSON.parse(raw); } catch (e) { fail('invalid JSON args: ' + e.message); }
  const action = args.action;
  const prov = loadProvider();

  if (action === 'models') {
    const list = (await getModels(prov))
      .filter(m => m.modality === 'video')
      .map(summarize)
      .sort((a, b) => Number(a.price_usd_per_second) - Number(b.price_usd_per_second));
    out({ ok: true, count: list.length, models: list });
    return;
  }

  if (action === 'upload') {
    if (!args.file) fail('file is required');
    out({ ok: true, upload: await uploadImage(prov, args.file, args.purpose || 'first_frame') });
    return;
  }

  if (action === 'create') {
    const { prompt, model, duration_seconds } = args;
    if (!prompt) fail('prompt is required');
    if (!model) fail('model is required (run action=models to see options)');
    if (!duration_seconds) fail('duration_seconds is required');

    const all = (await getModels(prov)).filter(m => m.modality === 'video').map(summarize);
    const m = all.find(x => x.id === model);
    if (!m) fail('unknown video model: ' + model, { hint: 'available: ' + all.map(x => x.id).join(', ') });
    if (!m.available) fail(`model ${model} is currently unavailable`);

    const dmin = m.duration_seconds.min, dmax = m.duration_seconds.max;
    if (!Number.isInteger(Number(duration_seconds)) || Number(duration_seconds) < dmin || Number(duration_seconds) > dmax) {
      fail(`duration_seconds must be an integer between ${dmin} and ${dmax} for ${model}`);
    }
    if (args.aspect_ratio) {
      if (!m.aspect_ratios.length) fail(`model ${model} does not accept aspect_ratio; use width/height instead`);
      if (!m.aspect_ratios.includes(args.aspect_ratio)) fail(`aspect_ratio must be one of ${m.aspect_ratios.join(', ')}`);
    }

    const body = {
      op: 'create',
      model,
      mode: 'background',
      prompt,
      duration_seconds: Number(duration_seconds)
    };
    if (args.aspect_ratio) body.aspect_ratio = args.aspect_ratio;
    if (args.size) body.size = args.size;
    if (args.width) body.width = Number(args.width);
    if (args.height) body.height = Number(args.height);
    if (args.seed !== undefined) body.seed = args.seed;

    // Optional image inputs (experimental; upload first via prepare_upload + PUT)
    if (args.first_frame) {
      const up = await uploadImage(prov, args.first_frame, 'first_frame');
      body.first_frame = up.upload_id;
    }
    if (args.last_frame) {
      const up = await uploadImage(prov, args.last_frame, 'last_frame');
      body.last_frame = up.upload_id;
    }
    if (Array.isArray(args.ref_images)) {
      let i = 1;
      for (const f of args.ref_images) {
        const up = await uploadImage(prov, f, 'ref_image');
        body['ref_image_' + i] = up.upload_id;
        i++;
      }
    }

    const idem = args.idempotency_key || crypto.randomUUID();
    const r = await call(prov, body, { 'Idempotency-Key': idem });
    if (r.status === 200 || r.status === 202) {
      const cost = (Number(m.price_usd_per_second) * Number(duration_seconds)).toFixed(4);
      out({
        ok: true,
        interaction_id: (r.json && (r.json.id || r.json.interaction_id)) || null,
        idempotency_key: idem,
        model,
        duration_seconds: Number(duration_seconds),
        estimated_cost_usd: cost,
        state: r.json && r.json.state,
        raw: r.json
      });
    } else {
      out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500), body_sent: { ...body, prompt: prompt.slice(0, 80) + '...' } });
      process.exit(1);
    }
    return;
  }

  if (action === 'status') {
    if (!args.interaction_id) fail('interaction_id is required');
    const r = await call(prov, { op: 'get', interaction_id: args.interaction_id });
    if (r.status !== 200) { out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500) }); process.exit(1); }
    const s = r.json;
    out({
      ok: true,
      id: s.id,
      state: s.state,
      stage: s.stage,
      queue: s.queue || null,
      progress: s.progress || null,
      failure: s.failure || null,
      result: s.result || null,
      billing: s.billing || null,
      request: s.request || null
    });
    return;
  }

  if (action === 'wait') {
    if (!args.interaction_id) fail('interaction_id is required');
    const maxWait = Number(args.max_wait_seconds || 900);
    const started = Date.now();
    let last = null;
    while (Date.now() - started < maxWait * 1000) {
      const r = await call(prov, { op: 'get', interaction_id: args.interaction_id });
      if (r.status !== 200) { out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500) }); process.exit(1); }
      last = r.json;
      const st = last.state;
      if (st === 'succeeded') {
        out({ ok: true, id: last.id, state: st, result: last.result || null, billing: last.billing || null, elapsed_seconds: Math.round((Date.now() - started) / 1000) });
        return;
      }
      if (['failed', 'cancelled', 'expired', 'recovery_required'].includes(st)) {
        out({ ok: false, id: last.id, state: st, stage: last.stage, failure: last.failure || null });
        process.exit(1);
      }
      if (last.queue && typeof last.queue === 'object') {
        console.error(`[wait] queued: position ${last.queue.position ?? '?'}, est. wait ${last.queue.estimated_wait_seconds ?? '?'}s`);
      } else if (last.progress && typeof last.progress === 'object') {
        console.error(`[wait] running: ${last.progress.elapsed_seconds ?? '?'}s elapsed`);
      } else {
        console.error(`[wait] state=${st} stage=${last.stage ?? ''}`);
      }
      const left = maxWait * 1000 - (Date.now() - started);
      if (left <= 0) break;
      await sleep(Math.min(15000, left));
    }
    out({ ok: false, id: args.interaction_id, state: last && last.state, error: `still not finished after ${maxWait}s; the task is NOT cancelled — call wait again with the same interaction_id` });
    process.exit(2);
  }

  if (action === 'download') {
    if (!args.interaction_id && !args.url) fail('interaction_id or url is required');
    let url = args.url;
    let id = args.interaction_id;
    if (!url) {
      const r = await call(prov, { op: 'get', interaction_id: id });
      if (r.status !== 200) { out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500) }); process.exit(1); }
      const s = r.json;
      if (s.state !== 'succeeded') { out({ ok: false, error: 'task not succeeded yet', state: s.state }); process.exit(1); }
      url = s.result && s.result.download_url;
      if (!url) { out({ ok: false, error: 'no download_url (still processing or result expired)' }); process.exit(1); }
    }
    if (!/^https:\/\//i.test(url)) fail('refusing non-https download url');
    const resp = await fetch(url, { redirect: 'manual' });
    if (resp.status >= 300 && resp.status < 400) fail('download redirected (' + resp.status + '), refusing to follow; call status again to refresh the link');
    if (!resp.ok) fail('download failed: HTTP ' + resp.status);
    const dir = outDir(args);
    const fname = args.filename || `${id || 'video'}-${Date.now()}.mp4`;
    const filePath = path.join(dir, fname);
    fs.writeFileSync(filePath, Buffer.from(await resp.arrayBuffer()));
    const size = fs.statSync(filePath).size;
    out({ ok: true, file: filePath, bytes: size, interaction_id: id || null });
    return;
  }

  if (action === 'list') {
    const r = await call(prov, { op: 'list', limit: args.limit || 10 });
    if (r.status !== 200) { out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500) }); process.exit(1); }
    out({ ok: true, ...r.json });
    return;
  }

  if (action === 'cancel') {
    if (!args.interaction_id) fail('interaction_id is required');
    const r = await call(prov, { op: 'cancel', interaction_id: args.interaction_id });
    if (r.status !== 200 && r.status !== 202) { out({ ok: false, status: r.status, error: (r.json && r.json.error) || r.text.slice(0, 500) }); process.exit(1); }
    out({ ok: true, ...r.json });
    return;
  }

  fail('unknown action: ' + action);
}

main().catch(e => fail(e && e.message ? e.message : String(e)));
