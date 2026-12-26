#!/usr/bin/env bash
set -euo pipefail

run_viewport() {
  local NAME="$1"
  local W="$2"
  local H="$3"
  local FONT_SCALE="${4:-100}"
  local SESSION="splash-${NAME}"
  trap "playwright-cli -s='$SESSION' close >/dev/null 2>&1 || true" RETURN

  playwright-cli -s="$SESSION" open http://localhost:3000 >/dev/null
  playwright-cli -s="$SESSION" resize "$W" "$H" >/dev/null

  if [ "$FONT_SCALE" != "100" ]; then
    playwright-cli -s="$SESSION" eval "() => { document.documentElement.style.fontSize = '${FONT_SCALE}%'; return document.documentElement.style.fontSize; }" >/dev/null
  fi

  echo "=== VIEWPORT: ${NAME} (${W}x${H}, font=${FONT_SCALE}%) ==="
  playwright-cli -s="$SESSION" eval "async () => {
    const snapshots = {};
    const stepIds = ['internet', 'services', 'auth', 'context'];
    const readBox = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 };
    };
    const takeSnap = (key) => {
      const card = document.querySelector('[data-testid=\"startup-card\"]');
      const label = document.querySelector('[data-testid=\"startup-status-label\"]');
      const subtext = document.querySelector('[data-testid=\"startup-subtext\"]');
      const steps = {};
      for (const id of stepIds) {
        const row = document.querySelector('[data-testid=\"startup-step-' + id + '\"]');
        const span = row?.children?.[1];
        const detail = row?.children?.[2];
        steps[id] = {
          status: row?.getAttribute('data-status'),
          row: readBox(row),
          label: readBox(span),
          detail: readBox(detail),
          text: span?.textContent?.trim(),
        };
      }
      snapshots[key] = {
        card: readBox(card),
        headline: { text: label?.textContent?.trim(), box: readBox(label) },
        subtext: { text: subtext?.textContent?.trim(), box: readBox(subtext) },
        steps,
        hOverflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    };

    const start = Date.now();
    return new Promise((resolve) => {
      const iv = setInterval(() => {
        const splash = document.querySelector('[data-testid=\"startup-splash\"]');
        if (!splash) { clearInterval(iv); resolve(analyze()); return; }
        const doneCount = stepIds.filter(id => document.querySelector('[data-testid=\"startup-step-' + id + '\"]')?.getAttribute('data-status') === 'done').length;
        const phase = splash.getAttribute('data-phase');
        const key = phase === 'ready' ? 'ready' : 'done_' + doneCount;
        if (!snapshots[key]) takeSnap(key);
        if (phase === 'ready' || Date.now() - start > 18000) {
          clearInterval(iv);
          resolve(analyze());
        }
      }, 60);

      function analyze() {
        const keys = Object.keys(snapshots);
        if (keys.length === 0) return { error: 'no snapshots' };
        const cards = keys.map(k => snapshots[k].card);
        const ws = cards.map(c => c.w);
        const hs = cards.map(c => c.h);
        const xs = cards.map(c => c.x);
        const ys = cards.map(c => c.y);
        const delta = (arr) => Math.round((Math.max(...arr) - Math.min(...arr)) * 100) / 100;

        const labelDeltas = {};
        for (const id of stepIds) {
          const ysL = keys.map(k => snapshots[k].steps[id].label.y);
          const xsL = keys.map(k => snapshots[k].steps[id].label.x);
          const hsL = keys.map(k => snapshots[k].steps[id].label.h);
          const wsL = keys.map(k => snapshots[k].steps[id].label.w);
          labelDeltas[id] = { dx: delta(xsL), dy: delta(ysL), dw: delta(wsL), dh: delta(hsL), minH: Math.min(...hsL), maxH: Math.max(...hsL) };
        }
        return {
          capturedStates: keys,
          cardSize: { w: ws[0], h: hs[0], x: xs[0], y: ys[0] },
          cardDeltas: { dx: delta(xs), dy: delta(ys), dw: delta(ws), dh: delta(hs) },
          headlineHeights: keys.map(k => ({ state: k, text: snapshots[k].headline.text, h: snapshots[k].headline.box.h, y: snapshots[k].headline.box.y })),
          subtextHeights: keys.map(k => ({ state: k, h: snapshots[k].subtext.box.h })),
          labelDeltas,
          anyHorizontalOverflow: keys.some(k => snapshots[k].hOverflow),
        };
      }
    });
  }"

  if [ "$NAME" = "desktop" ] || [ "$NAME" = "android360" ] || [ "$NAME" = "android320" ] || [ "$NAME" = "android390_large" ]; then
    playwright-cli -s="$SESSION" screenshot --filename=".verify/splash-${NAME}-ready.png" >/dev/null
  fi
}

run_viewport desktop 1440 900 100
run_viewport android360 360 800 100
run_viewport android320 320 640 100
run_viewport android390_large 390 844 120
