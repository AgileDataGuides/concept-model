<script lang="ts">
	// The Concept Map (Step 8 and the Concept Map tab): the Concept Model as one
	// picture, drawn the way the Blue Book draws it. Concepts are blue sticky
	// notes, Domains are pinned sheets of paper, Events are diamonds, and every
	// Relationship is a gentle green curve carrying both its verbs. Plain SVG,
	// following the Context Plane's own ConceptMapView: pan, zoom, fit, drag to
	// place. Positions save to this Map (the model), never to the shared Concept.
	//
	// With `picture`, it draws the same Map as a plain SVG with nothing to
	// move and no pan or zoom. Export SVG (map-svg.ts) saves that picture, so
	// the file always matches the Map on screen.
	//
	// It draws only the layers that are on (map-layers.svelte.ts): on screen
	// the ones the switches in its top bar show, in a picture the `layers` it
	// is given. Turning a layer off never moves anything.
	import '@fontsource/caveat-brush';
	import { getContext } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { SVGAttributes } from 'svelte/elements';
	import type { DataAdapter } from '#lib/cp-shared.ts';
	import type { CmRelationship, CmView } from '#lib/model/graph-view.ts';
	import { setModelFields } from '#lib/model/graph-actions.ts';
	import {
		bendsFor,
		bounds,
		curveControl,
		curvePoint,
		DIAMOND,
		DOMAIN_RULE_Y,
		domainMembers,
		edgePoint,
		LABEL_H,
		LABEL_LINE,
		labelBox,
		labelWidth,
		lineLabels,
		mapGeometry,
		NOTE,
		noteText,
		tilt,
		wrap,
		type Box,
		type LineLabel,
		type LineRules,
		type Placed
	} from '#lib/model/map-layout.ts';
	import { relationshipSentences, relationshipTriple, ruleWords } from '#lib/model/rules.ts';
	import { colorOf } from '#lib/constants/context-types.ts';
	import type { Point } from '#lib/types.ts';
	import { BUTTON, CARD, CONCEPT_MAP, INPUT } from '#lib/ui/tokens.ts';
	import ToggleSwitch from '../ui/ToggleSwitch.svelte';
	import { MAP_LAYERS, showLayer, shownLayers, type MapLayer } from './map-layers.svelte';

	let { cm, picture = false, layers }: { cm: CmView; picture?: boolean; layers?: readonly MapLayer[] } = $props();

	const shown = $derived(new Set(layers ?? shownLayers()));

	const adapter = getContext<DataAdapter>('dataAdapter');

	// Events keep their entity colour, with the § 12 opacity suffixes. Notes,
	// sheets and curves take the Blue Book's own colours (tokens.md concept_map).
	const EVENT = colorOf('global_core_business_event');
	const {
		note: NOTE_STYLE,
		noteShadow,
		noteFold,
		notePin,
		noteLabel,
		domainCard,
		domainShadow,
		domainTape,
		domainRule,
		domainTitle,
		relationshipLine,
		relationshipLabel,
		eventLabel,
		selected: SELECTED
	} = CONCEPT_MAP;

	// Filter ids must be unique in the page
	const uid = $props.id();
	const noteShadowId = `cm-note-shadow-${uid}`;
	const sheetShadowId = `cm-sheet-shadow-${uid}`;

	let width = $state(0);
	let height = $state(0);
	let panX = $state(40);
	let panY = $state(40);
	let zoom = $state(1);
	let svgEl = $state<SVGSVGElement | null>(null);

	type Kind = 'concept' | 'event';
	// A press that moves less than this, in screen pixels, is a click, not a drag
	const DRAG_SLOP = 3;
	let drag = $state<{ id: string; kind: Kind; dx: number; dy: number; start: Point; moved: boolean } | null>(null);
	let dragAt = $state<Record<string, Point>>({});
	let pan = $state<{ x: number; y: number; px: number; py: number } | null>(null);
	// A Domain's sheet dragged by its name moves everything in it together
	let sheetDrag = $state<{ id: string; start: Point; members: Placed[]; moved: boolean } | null>(null);
	// The note, diamond or sheet with focus, from Tab or a click, looks selected
	// like the one being dragged, so a keyboard user can see what the arrow keys will move
	let focusId = $state<string | null>(null);

	const geometry = $derived(mapGeometry(cm, dragAt));

	function isSelected(id: string): boolean {
		return drag?.id === id || sheetDrag?.id === id || focusId === id;
	}

	/**
	 * What makes a note, a diamond or a Domain's name something to move: a
	 * keyboard stop that takes a drag and the arrow keys, and looks selected
	 * while it has focus. A picture has nothing to move.
	 */
	function handle(
		id: string,
		label: string,
		onpointerdown: (e: PointerEvent) => void,
		onkeydown: (e: KeyboardEvent) => void
	): SVGAttributes<SVGGElement> {
		if (picture) return {};
		return {
			role: 'button',
			tabindex: 0,
			'aria-label': label,
			class: 'cursor-grab outline-none',
			onpointerdown,
			onkeydown,
			onfocus: () => (focusId = id),
			onblur: () => (focusId = null)
		};
	}

	function nameOf(conceptId: string): string {
		return cm.conceptById.get(conceptId)?.name ?? '?';
	}

	function lineTitle(rel: CmRelationship): string {
		const source = nameOf(rel.sourceId);
		const target = nameOf(rel.targetId);
		// With Relationship Rules off, the hover carries the verbs and no rule words
		const rule = shown.has('rules') ? rel.rule : undefined;
		const s = relationshipSentences({ label: rel.verb, inverseLabel: rel.inverseVerb, rule }, source, target);
		const inverse = s.inverse ?? (rel.inverseVerb ? relationshipTriple(target, rel.inverseVerb, source) : undefined);
		return [s.forward ?? relationshipTriple(source, rel.verb, target), inverse].filter(Boolean).join('\n');
	}

	/** The Step 7 rule words under each verb, for the ends of the rule that are set. */
	function rulesOf(rel: CmRelationship): LineRules {
		return {
			forward: rel.rule?.forward ? ruleWords(rel.rule.forward) : undefined,
			inverse: rel.rule?.inverse && rel.inverseVerb ? ruleWords(rel.rule.inverse) : undefined
		};
	}

	type LabelPiece = { x: number; rect: { x: number; y: number; w: number; h: number }; lines: { text: string; y: number }[] };

	/**
	 * What a label draws, by the Relationship Verbs and Relationship Rules
	 * layers. Every label is laid out with its verb and its rule words, so a
	 * switch never moves anything: it only picks which line of the label to
	 * draw. Both on: the verb with the rule words under it. Verbs only: the
	 * verb line. Rules only: the rule-words line, with the verb's direction
	 * mark when there is one. Nothing when the label has no line to draw.
	 */
	function labelPiece(l: LineLabel): LabelPiece | null {
		const verbOn = shown.has('verbs');
		const ruleOn = shown.has('rules') && !!l.rule;
		if (!verbOn && !ruleOn) return null;
		const top = l.y - l.h / 2;
		const verbLine = { text: l.text, y: top + LABEL_H / 2 + 4.5 };
		const mark = verbOn ? undefined : l.text.match(/[‹›↑↓]/u)?.[0];
		const ruleText = !mark ? (l.rule ?? '') : l.text.startsWith(mark) ? `${mark} ${l.rule}` : `${l.rule} ${mark}`;
		const ruleLine = { text: ruleText, y: top + LABEL_H / 2 + LABEL_LINE + 4.5 };
		if (verbOn && ruleOn) return { x: l.x, rect: { x: l.x - l.w / 2, y: top, w: l.w, h: l.h }, lines: [verbLine, ruleLine] };
		const [line, y] = verbOn ? [verbLine, top] : [ruleLine, top + LABEL_LINE];
		const w = labelWidth(line.text);
		return { x: l.x, rect: { x: l.x - w / 2, y, w, h: LABEL_H }, lines: [line] };
	}

	// Relationship curves. A single curve bows gently, to a side worked out from
	// the pair so it stays put. Curves between the same two Concepts bow apart.
	// Each curve carries both Step 6 verbs, the verb near its source Concept and
	// the inverse verb near its target, each with its Step 7 rule words under it
	// (lineLabels), so it reads as the book's sentence: "places / one or many".
	const lines = $derived.by(() => {
		const byPair = new Map<string, CmRelationship[]>();
		for (const rel of cm.relationships) {
			const key = [rel.sourceId, rel.targetId].sort().join('|');
			byPair.set(key, [...(byPair.get(key) ?? []), rel]);
		}
		const out: { rel: CmRelationship; path: string; mx: number; my: number; labels: LineLabel[] }[] = [];
		for (const [key, rels] of byPair) {
			const [firstId, secondId] = key.split('|');
			const a = geometry.concepts.get(firstId);
			const b = geometry.concepts.get(secondId);
			if (!a || !b) continue;
			const side = tilt(key, 1) >= 0 ? 1 : -1;
			const bends = bendsFor(rels.length, relationshipLine.bend * side);
			rels.forEach((rel, i) => {
				if (rel.sourceId === rel.targetId) {
					const x = a.x + a.w / 2;
					const lift = i * 16;
					const mx = x + 48 + lift;
					const rules = rulesOf(rel);
					const forward = { text: rel.verb, rule: rules.forward, x: mx, ...labelBox(rel.verb, rules.forward) };
					const inverse = { text: rel.inverseVerb, rule: rules.inverse, x: mx, ...labelBox(rel.inverseVerb, rules.inverse) };
					const labels: LineLabel[] = rel.inverseVerb
						? [
								{ ...forward, y: a.y - forward.h / 2 },
								{ ...inverse, y: a.y + inverse.h / 2 }
							]
						: [{ ...forward, y: a.y }];
					out.push({ rel, path: `M ${x} ${a.y - 10} C ${x + 60 + lift} ${a.y - 50 - lift}, ${x + 60 + lift} ${a.y + 50 + lift}, ${x} ${a.y + 10}`, mx, my: a.y, labels });
					return;
				}
				// Laid out first to second Concept, so curves between the same pair bow apart
				const ctrl = curveControl(a, b, bends[i]);
				const [edgeA, edgeB] = [edgePoint(a, ctrl), edgePoint(b, ctrl)];
				// Orient the ends source to target, so each verb sits near its own Concept
				const [p1, p2] = rel.sourceId === firstId ? [edgeA, edgeB] : [edgeB, edgeA];
				const mid = curvePoint(p1, p2, ctrl, 0.5);
				out.push({
					rel,
					path: `M ${p1.x} ${p1.y} Q ${ctrl.x} ${ctrl.y} ${p2.x} ${p2.y}`,
					mx: mid.x,
					my: mid.y,
					labels: lineLabels(p1, p2, rel.verb, rel.inverseVerb, ctrl, rulesOf(rel))
				});
			});
		}
		return out;
	});

	// What each line's labels draw with the layers that are on. The layout above never reads the layers.
	const linePieces = $derived(new Map(lines.map((l) => [l.rel.id, l.labels.map(labelPiece).filter((p): p is LabelPiece => !!p)])));

	const lineMid = $derived(new Map(lines.map((l) => [l.rel.id, { x: l.mx, y: l.my }])));

	// Thin dashed connectors from each diamond to what it joins or sits on.
	// Each one is drawn only while the layer at its far end is on, so a
	// connector never points at nothing.
	const connectors = $derived.by(() => {
		const out: { key: string; to: MapLayer; x1: number; y1: number; x2: number; y2: number }[] = [];
		for (const ev of cm.events) {
			const d = geometry.events.get(ev.id);
			if (!d) continue;
			const targets = new Set(ev.conceptIds);
			if (ev.conceptId) targets.add(ev.conceptId);
			for (const conceptId of targets) {
				const c = geometry.concepts.get(conceptId);
				if (!c) continue;
				const p = edgePoint(c, d);
				out.push({ key: `${ev.id}-${conceptId}`, to: 'concepts', x1: d.x, y1: d.y, x2: p.x, y2: p.y });
			}
			const mid = ev.relationshipId ? lineMid.get(ev.relationshipId) : undefined;
			if (mid) out.push({ key: `${ev.id}-rel`, to: 'relationships', x1: d.x, y1: d.y, x2: mid.x, y2: mid.y });
		}
		return out;
	});

	// ── Pointer and keyboard ──

	function toWorld(e: PointerEvent): Point {
		const r = svgEl!.getBoundingClientRect();
		return { x: (e.clientX - r.left - panX) / zoom, y: (e.clientY - r.top - panY) / zoom };
	}

	function startDrag(e: PointerEvent, id: string, kind: Kind, box: Box) {
		if (e.button !== 0) return;
		e.stopPropagation();
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		const p = toWorld(e);
		drag = { id, kind, dx: p.x - box.x, dy: p.y - box.y, start: p, moved: false };
	}

	function startSheetDrag(e: PointerEvent, domainId: string) {
		if (e.button !== 0) return;
		e.stopPropagation();
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		sheetDrag = { id: domainId, start: toWorld(e), members: domainMembers(cm, geometry, domainId), moved: false };
	}

	function startPan(e: PointerEvent) {
		if (e.button !== 0) return;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		pan = { x: e.clientX, y: e.clientY, px: panX, py: panY };
	}

	/** Whether the pointer has left the click zone around where the press started. */
	function beyondSlop(p: Point, start: Point): boolean {
		return Math.hypot(p.x - start.x, p.y - start.y) * zoom >= DRAG_SLOP;
	}

	function onPointerMove(e: PointerEvent) {
		if (sheetDrag) {
			const p = toWorld(e);
			if (!sheetDrag.moved && !beyondSlop(p, sheetDrag.start)) return;
			const dx = p.x - sheetDrag.start.x;
			const dy = p.y - sheetDrag.start.y;
			dragAt = Object.fromEntries(sheetDrag.members.map((m) => [m.id, { x: Math.round(m.at.x + dx), y: Math.round(m.at.y + dy) }]));
			sheetDrag.moved = true;
		} else if (drag) {
			const p = toWorld(e);
			if (!drag.moved && !beyondSlop(p, drag.start)) return;
			dragAt = { [drag.id]: { x: Math.round(p.x - drag.dx), y: Math.round(p.y - drag.dy) } };
			drag.moved = true;
		} else if (pan) {
			panX = pan.px + (e.clientX - pan.x);
			panY = pan.py + (e.clientY - pan.y);
		}
	}

	/** Save new spots for notes, diamonds and sheets in one write. */
	async function savePositions(moves: Placed[]) {
		const layout = { concepts: { ...cm.layout.concepts }, events: { ...cm.layout.events }, domains: { ...cm.layout.domains } };
		for (const m of moves) (m.kind === 'concept' ? layout.concepts : m.kind === 'event' ? layout.events : layout.domains)[m.id] = m.at;
		// A model with no sheet ever moved by its name keeps no domains map, so its file stays as it was
		const { domains, ...rest } = layout;
		await setModelFields(adapter, cm, { layout: Object.keys(domains).length > 0 ? layout : rest });
	}

	async function onPointerUp() {
		pan = null;
		if (!sheetDrag && !drag) return;
		const at = dragAt;
		let moves: Placed[] = [];
		if (sheetDrag) {
			const { members, moved } = sheetDrag;
			sheetDrag = null;
			if (moved) moves = members.map((m) => ({ ...m, at: at[m.id] ?? m.at }));
		} else if (drag) {
			const { id, kind, moved } = drag;
			drag = null;
			if (moved && at[id]) moves = [{ id, kind, at: at[id] }];
		}
		try {
			if (moves.length > 0) await savePositions(moves);
		} finally {
			// Drop the overrides, saved or not, unless a new drag has taken them over meanwhile
			if (dragAt === at) dragAt = {};
		}
	}

	/** The browser took the pointer back mid-press: nothing moves. */
	function onPointerCancel() {
		pan = null;
		drag = null;
		sheetDrag = null;
		dragAt = {};
	}

	/** How far an arrow key moves something: 10, or 40 with Shift. */
	function arrowStep(e: KeyboardEvent): Point | undefined {
		const step = e.shiftKey ? 40 : 10;
		const move: Record<string, Point> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } };
		return move[e.key];
	}

	function nudge(e: KeyboardEvent, id: string, kind: Kind, box: Box) {
		const by = arrowStep(e);
		if (!by) return;
		e.preventDefault();
		savePositions([{ id, kind, at: { x: box.x + by.x, y: box.y + by.y } }]);
	}

	function nudgeSheet(e: KeyboardEvent, domainId: string) {
		const by = arrowStep(e);
		if (!by) return;
		e.preventDefault();
		savePositions(domainMembers(cm, geometry, domainId).map((m) => ({ ...m, at: { x: m.at.x + by.x, y: m.at.y + by.y } })));
	}

	function zoomBy(factor: number, sx = width / 2, sy = height / 2) {
		const next = Math.max(0.25, Math.min(3, zoom * factor));
		panX = sx - ((sx - panX) / zoom) * next;
		panY = sy - ((sy - panY) / zoom) * next;
		zoom = next;
	}

	function fit() {
		const b = bounds(geometry);
		if (!b || width === 0 || height === 0) return;
		const pad = 40;
		const w = Math.max(1, b.right - b.left);
		const h = Math.max(1, b.bottom - b.top);
		zoom = Math.max(0.25, Math.min(1.5, Math.min((width - pad * 2) / w, (height - pad * 2) / h)));
		panX = (width - w * zoom) / 2 - b.left * zoom;
		panY = (height - h * zoom) / 2 - b.top * zoom;
	}

	// Fit once, when the Map first has both a size and something to show
	let fitted = false;
	$effect(() => {
		if (!fitted && width > 0 && height > 0 && (cm.concepts.length > 0 || cm.domains.length > 0)) {
			fitted = true;
			fit();
		}
	});

	// Wheel zoom needs a non-passive listener to stop the page scrolling
	const wheelZoom: Attachment<SVGSVGElement> = (el) => {
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const r = el.getBoundingClientRect();
			zoomBy(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top);
		};
		el.addEventListener('wheel', onWheel, { passive: false });
		return () => el.removeEventListener('wheel', onWheel);
	};
</script>

<!-- The shadows the notes and sheets use -->
{#snippet shadows()}
	<defs>
		<filter id={noteShadowId} x="-20%" y="-20%" width="150%" height="150%">
			<feDropShadow dx={noteShadow.dx} dy={noteShadow.dy} stdDeviation={noteShadow.blur} flood-color={noteShadow.color} flood-opacity={noteShadow.opacity} />
		</filter>
		<filter id={sheetShadowId} x="-10%" y="-10%" width="120%" height="130%">
			<feDropShadow dx={domainShadow.dx} dy={domainShadow.dy} stdDeviation={domainShadow.blur} flood-color={domainShadow.color} flood-opacity={domainShadow.opacity} />
		</filter>
	</defs>
{/snippet}

<!-- The Map itself, the same on screen and in a picture, one layer at a time -->
{#snippet drawing()}
	<!-- Domains: pinned sheets of paper around their notes, faint so the notes stand out -->
	{#if shown.has('domains')}{@render domains()}{/if}

	<!-- Connectors from diamonds, each while the layer at its far end is on -->
	{#if shown.has('events')}
		{#each connectors as c (c.key)}
			{#if shown.has(c.to)}
				<line x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} stroke="{EVENT}40" stroke-width="1" stroke-dasharray="3 3" />
			{/if}
		{/each}
	{/if}

	<!-- Relationships: green curves, each with its Step 6 verbs and Step 7 rule words.
	     Each of the three can show without the others. The hover sentences are text
	     too, so they go with the verbs. -->
	{#if shown.has('relationships') || shown.has('verbs') || shown.has('rules')}
		{#each lines as line (line.rel.id)}
			<g>
				{#if shown.has('verbs')}
					<title>{lineTitle(line.rel)}</title>
				{/if}
				{#if shown.has('relationships')}
					<path d={line.path} fill="none" stroke={relationshipLine.stroke} stroke-width={relationshipLine.strokeWidth} />
				{/if}
				{#if shown.has('verbs') || shown.has('rules')}
					{#each linePieces.get(line.rel.id) ?? [] as piece, i (i)}
						<rect x={piece.rect.x} y={piece.rect.y} width={piece.rect.w} height={piece.rect.h} rx={relationshipLabel.rx} fill={relationshipLabel.backing} fill-opacity={relationshipLabel.backingOpacity} />
						<!-- The verb, then under it the rule words: the book's Step 7 sentence -->
						{#each piece.lines as t, j (j)}
							<text x={piece.x} y={t.y} text-anchor="middle" font-family={relationshipLabel.fontFamily} font-size={relationshipLabel.size} fill={relationshipLabel.fill}>{t.text}</text>
						{/each}
					{/each}
				{/if}
			</g>
		{/each}
	{/if}

	<!-- Concepts: sticky notes, each turned a little -->
	{#if shown.has('concepts')}{@render concepts()}{/if}

	<!-- Core Business Events -->
	{#if shown.has('events')}{@render events()}{/if}
{/snippet}

{#snippet domains()}
	{#each geometry.domains as domain (domain.id)}
		{@const r = domain.rect}
		<g transform="rotate({tilt(domain.id, domainCard.tiltMaxDeg)} {(r.left + r.right) / 2} {(r.top + r.bottom) / 2})">
			<g opacity={domainCard.opacity}>
				<rect
					x={r.left}
					y={r.top}
					width={r.right - r.left}
					height={r.bottom - r.top}
					rx={domainCard.rx}
					fill={domainCard.fill}
					stroke={domainCard.stroke}
					stroke-width={domainCard.strokeWidth}
					filter="url(#{sheetShadowId})"
				/>
				<line x1={r.left} y1={r.top + DOMAIN_RULE_Y} x2={r.right} y2={r.top + DOMAIN_RULE_Y} stroke={domainRule.stroke} stroke-width={domainRule.strokeWidth} />
				<rect
					x={r.left + 18}
					y={r.top - domainTape.height / 2}
					width={domainTape.width}
					height={domainTape.height}
					fill={domainTape.fill}
					transform="rotate(-6 {r.left + 18 + domainTape.width / 2} {r.top})"
				/>
				<rect
					x={r.right - 18 - domainTape.width}
					y={r.top - domainTape.height / 2}
					width={domainTape.width}
					height={domainTape.height}
					fill={domainTape.fill}
					transform="rotate(5 {r.right - 18 - domainTape.width / 2} {r.top})"
				/>
			</g>
			{#if isSelected(domain.id)}
				<rect
					x={r.left}
					y={r.top}
					width={r.right - r.left}
					height={r.bottom - r.top}
					rx={domainCard.rx}
					fill="none"
					stroke={SELECTED.sheetStroke}
					stroke-width={SELECTED.sheetStrokeWidth}
					pointer-events="none"
				/>
			{/if}
			<!-- The name band is the sheet's handle: drag it to move the Domain and everything in it -->
			<g
				{...handle(
					domain.id,
					`${domain.name}. Drag its name, or use the arrow keys, to move the Domain and everything in it.`,
					(e) => startSheetDrag(e, domain.id),
					(e) => nudgeSheet(e, domain.id)
				)}
			>
				{#if !picture}
					<rect x={r.left} y={r.top} width={r.right - r.left} height={DOMAIN_RULE_Y} fill="transparent" />
				{/if}
				<text
					x={r.left + 16}
					y={r.top + 32}
					font-family={domainTitle.fontFamily}
					font-weight={domainTitle.fontWeight}
					font-size={domainTitle.size}
					fill={domainTitle.fill}
					opacity={domainTitle.opacity}>{domain.name}</text
				>
			</g>
		</g>
	{/each}
{/snippet}

{#snippet concepts()}
	{#each cm.concepts as concept (concept.id)}
		{@const box = geometry.concepts.get(concept.id)}
		{#if box}
			{@const text = noteText(concept.name)}
			{@const left = box.x - NOTE / 2}
			{@const top = box.y - NOTE / 2}
			{@const chosen = isSelected(concept.id)}
			<g
				{...handle(
					concept.id,
					`${concept.name}. Drag, or use the arrow keys, to move it.`,
					(e) => startDrag(e, concept.id, 'concept', box),
					(e) => nudge(e, concept.id, 'concept', box)
				)}
				transform="rotate({tilt(concept.id, NOTE_STYLE.tiltMaxDeg)} {box.x} {box.y})"
			>
				<rect
					x={left}
					y={top}
					width={NOTE}
					height={NOTE}
					rx={NOTE_STYLE.rx}
					fill={NOTE_STYLE.fill}
					stroke={chosen ? SELECTED.noteStroke : 'none'}
					stroke-width={chosen ? SELECTED.noteStrokeWidth : 0}
					filter="url(#{noteShadowId})"
				/>
				<path
					d="M {left + NOTE - noteFold.size} {top + NOTE} L {left + NOTE} {top + NOTE - noteFold.size} L {left + NOTE + 1} {top + NOTE + 1} Z"
					fill={noteFold.fill}
				/>
				<circle cx={box.x} cy={top + 7} r={notePin.r} fill={notePin.fill} />
				<text text-anchor="middle" font-family={noteLabel.fontFamily} font-size={text.size} fill={noteLabel.fill}>
					{#each text.lines as lineText, i (i)}
						<tspan x={box.x} y={box.y + (i - (text.lines.length - 1) / 2) * text.lineHeight + text.size * 0.35}>{lineText}</tspan>
					{/each}
				</text>
			</g>
		{/if}
	{/each}
{/snippet}

{#snippet events()}
	{#each cm.events as ev (ev.id)}
		{@const d = geometry.events.get(ev.id)}
		{#if d}
			<g
				{...handle(
					ev.id,
					`${ev.name}. Drag, or use the arrow keys, to move it.`,
					(e) => startDrag(e, ev.id, 'event', d),
					(e) => nudge(e, ev.id, 'event', d)
				)}
			>
				<polygon
					points="{d.x},{d.y - DIAMOND} {d.x + DIAMOND},{d.y} {d.x},{d.y + DIAMOND} {d.x - DIAMOND},{d.y}"
					fill="{EVENT}12"
					stroke={EVENT}
					stroke-width={isSelected(ev.id) ? SELECTED.diamondStrokeWidth : 1.5}
				/>
				<text
					x={d.x}
					y={d.y + DIAMOND + 12}
					text-anchor="middle"
					font-family={eventLabel.fontFamily}
					font-size={eventLabel.size}
					font-weight={eventLabel.fontWeight}
					fill={EVENT}
				>
					{#each wrap(ev.name, 26) as lineText, i (i)}
						<tspan x={d.x} dy={i === 0 ? 0 : 12}>{lineText}</tspan>
					{/each}
				</text>
			</g>
		{/if}
	{/each}
{/snippet}

{#if picture}
	<!-- A still picture for Export SVG: map-svg.ts sizes it, puts it on white and embeds the font -->
	<svg>
		{@render shadows()}
		{@render drawing()}
	</svg>
{:else}
	<div class="relative w-full h-full min-h-96 {CONCEPT_MAP.canvas} overflow-hidden" bind:clientWidth={width} bind:clientHeight={height}>
		<!-- On a narrow Map the controls wrap under the hint rather than squeeze it -->
		<div class="absolute top-2 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
			<p class="{INPUT.label} basis-64 grow">Drag a note, a diamond, or a Domain by its name to move it, or use the arrow keys. Drag the background to pan, scroll to zoom.</p>
			<div class="flex items-stretch gap-2 ml-auto pointer-events-auto">
				<!-- One switch per layer: off hides it here, on every other Map and in Export SVG -->
				<div class="{CARD} flex items-center" role="group" aria-label="Layers on the Map">
					{#each MAP_LAYERS as layer (layer.id)}
						<ToggleSwitch checked={shown.has(layer.id)} label={layer.label} title={layer.title} onChange={(on) => showLayer(layer.id, on)} />
					{/each}
				</div>
				<button type="button" class={BUTTON.secondary} onclick={() => zoomBy(1 / 1.2)} aria-label="Zoom out">&minus;</button>
				<button type="button" class={BUTTON.secondary} onclick={() => zoomBy(1.2)} aria-label="Zoom in">+</button>
				<button type="button" class={BUTTON.secondary} onclick={fit}>Fit</button>
			</div>
		</div>

		{#if cm.concepts.length === 0 && cm.domains.length === 0}
			<div class="absolute inset-0 flex items-center justify-center">
				<p class="text-[10px] text-slate-300 italic">Nothing on the Map yet. Add Domains in Step 1 and Concepts in Step 4.</p>
			</div>
		{/if}

		<svg
			bind:this={svgEl}
			{@attach wheelZoom}
			class="w-full h-full select-none touch-none {pan ? 'cursor-grabbing' : 'cursor-grab'}"
			role="application"
			aria-label="Concept Map"
			onpointerdown={startPan}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerCancel}
		>
			{@render shadows()}
			<g transform="translate({panX} {panY}) scale({zoom})">
				{@render drawing()}
			</g>
		</svg>
	</div>
{/if}
