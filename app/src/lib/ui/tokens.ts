// Class strings from design/tokens.md, for the Steps, Concept Map, Definitions, Core Business Events and Business Event Matrix views.
//
// tokens.md is the authority: if this file and tokens.md ever disagree,
// tokens.md wins and this file is stale. The app keeps its own copy because
// the public repo does not bundle @context-plane/shared/design-tokens.

import type { W } from '#lib/types.ts';

export const BUTTON = {
	/** buttons.secondary_slate */
	secondary: 'px-3 py-1.5 text-sm font-medium rounded-lg bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition-colors',
	/** buttons.success_create_outlined */
	add: 'px-3 py-1.5 text-sm font-medium rounded-lg bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-50 transition-colors',
	/** buttons.primary_save.class_clean, the Disabled Buttons pattern */
	disabled: 'px-3 py-1.5 text-sm font-medium rounded-lg bg-white text-slate-300 border border-slate-200 cursor-not-allowed'
};

export const INPUT = {
	/** form_inputs.text */
	text: 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white',
	/** form_inputs.select */
	select: 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white',
	/** form_inputs.textarea */
	textarea: 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-white',
	/** form_inputs.label_small */
	label: 'block text-[10px] font-medium text-slate-500 mb-1',
	/** form_inputs.edit_inline_input */
	inline: 'text-sm text-slate-700 px-1 border border-blue-400 rounded outline-none'
};

export const TYPE = {
	/** typography.label_table_header */
	sectionHeader: 'text-[11px] font-semibold uppercase tracking-wider text-slate-500',
	/** typography.placeholder_italic_unset */
	placeholder: 'text-slate-300 italic',
	/** typography.card_title */
	cardTitle: 'text-xs font-medium text-slate-800 leading-tight'
};

/** cards.default */
export const CARD = 'bg-white rounded-lg shadow-sm border border-slate-200';

/** cards.list_divider, added to a card that holds a list of rows */
export const CARD_LIST_DIVIDER = 'divide-y divide-slate-100';

/** A Concept named in another Concept's Definition. Keeps the size of the sentence around it. */
export const CONCEPT_LINK = 'text-blue-600 hover:underline';

/** interactions.click_to_edit_hover */
export const CLICK_TO_EDIT = 'hover:bg-slate-50';

export const STEP_RAIL = {
	container: 'w-72 shrink-0 border-r border-slate-200 bg-slate-50 overflow-y-auto',
	row: 'w-full text-left flex items-start gap-2 px-3 py-2 border-l-2 transition-colors',
	rowActive: 'bg-white border-blue-600',
	rowInactive: 'border-transparent hover:bg-slate-100',
	labelActive: 'text-xs font-semibold text-slate-800',
	labelInactive: 'text-xs font-medium text-slate-600',
	status: 'text-[10px] text-slate-400 leading-tight',
	statusSkipped: 'text-[10px] text-slate-400 italic leading-tight',
	dotStarted: 'mt-1 w-2 h-2 shrink-0 rounded-full bg-slate-600',
	dotEmpty: 'mt-1 w-2 h-2 shrink-0 rounded-full border border-slate-300',
	dotSkipped: 'mt-1.5 w-2 h-0.5 shrink-0 rounded bg-slate-400',
	/** The same rows as a list picker inside a panel (Step 5). */
	listContainer: 'rounded-lg border border-slate-200 bg-slate-50 overflow-hidden',
	/** The line over the last rows of a rail (the parked list, the Definitions' Relationships and Events). */
	divider: 'mt-2 pt-2 border-t border-slate-200'
};

/** tokens.md definitions_rail: the step rail's rows down the left of the Definitions tab (DESIGN_SYSTEM.md § 18). */
export const DEFINITIONS_RAIL = {
	/** The Search Filter's place at the top of the rail. It stays in view while the rail scrolls. */
	search: 'sticky top-0 z-10 px-3 pt-1 pb-2 bg-slate-50 border-b border-slate-200',
	/** Around a Domain name (typography.label_table_header) over its Concept rows. */
	group: 'px-3 pt-3 pb-1',
	/** Around the rail's empty-state lines ("No Concepts yet.", "No Concept matches."), level with the rows. */
	hint: 'px-3 py-2',
	/** The card a jump landed on, until the reader scrolls by hand or jumps elsewhere (interactions.selection_ring). */
	jumped: 'ring-2 ring-blue-500 ring-offset-1',
	/** Pixels left above a card after a jump. */
	jumpGap: 16,
	/** Pixels below the top of the Definitions: the last card above this line is the one being read. */
	readLine: 48
};

export const STEP_PANEL = {
	label: 'text-xs font-semibold text-slate-500',
	question: 'text-base font-semibold text-slate-800',
	description: 'text-xs text-slate-500 leading-relaxed',
	readMore: 'text-xs text-blue-600 hover:underline',
	body: 'px-6 py-5',
	/** The header over the Map in Step 8. */
	bodyTop: 'px-6 pt-5',
	/** The app's own guidance line under the book's description, where a step needs more help. */
	guide: 'text-xs text-slate-700 leading-relaxed'
};

/** tokens.md step_nav: Back and Next under the selected step (DESIGN_SYSTEM.md § 18 Step Nav). */
export const STEP_NAV = {
	bar: 'shrink-0 flex items-center justify-between gap-3 px-6 py-2.5 border-t border-slate-200 bg-white',
	/** buttons.secondary_slate, with room for the arrow */
	button:
		'inline-flex items-center gap-1.5 min-w-0 px-3 py-1.5 text-sm font-medium rounded-lg bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition-colors',
	label: 'truncate',
	/** Heroicons outline arrow-left / arrow-right */
	icon: 'w-4 h-4 shrink-0'
};

/** tokens.md story_text: a Business Story read in Step 4 (DESIGN_SYSTEM.md § 18 Concepts by story). */
export const STORY_TEXT = {
	body: 'bg-white rounded-lg shadow-sm border border-slate-200 p-3 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto',
	/** A Concept already in this story, the Concept sticky-note blue */
	found: 'rounded-sm bg-blue-100 text-slate-900 hover:bg-blue-200 transition-colors',
	/** A Concept the text names that is not in this story yet: a light box, no fill */
	named: 'rounded-sm px-1 ring-1 ring-blue-300 hover:bg-blue-50 transition-colors',
	/** The Details popup's "Link to story", opened from such a mark */
	linkBox: 'rounded-lg border border-blue-200 bg-blue-50 p-3 mb-3 flex flex-wrap items-center justify-between gap-2',
	linkText: 'text-xs text-slate-700'
};

export const CHOICE_CHIPS = {
	wrapper: 'inline-flex flex-wrap gap-1',
	base: 'px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors',
	active: 'bg-blue-50 text-blue-700 border-blue-300',
	inactive: 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50',
	/** A multi-pick at its limit (the Disabled Buttons pattern). */
	disabled: 'bg-white text-slate-300 border-slate-200 cursor-not-allowed',
	/** Added to base + active for a chip that can be taken off. */
	removable: 'inline-flex items-center gap-1',
	removeButton: 'rounded text-blue-400 hover:text-blue-700 transition-colors',
	/** Heroicons outline x-mark, sized to the chip text. */
	removeIcon: 'w-3 h-3'
};

export const STATE_CHIPS = {
	base: 'inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border',
	neutral: 'bg-slate-50 text-slate-600 border-slate-200',
	positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
	warning: 'bg-amber-50 text-amber-700 border-amber-200',
	negative: 'bg-red-50 text-red-700 border-red-200'
};

export type StateTone = 'neutral' | 'positive' | 'warning' | 'negative';

export const HINT = {
	quiet: 'flex items-start gap-1.5 text-[11px] text-slate-500 leading-snug',
	icon: 'w-3.5 h-3.5 shrink-0 mt-px text-slate-400'
};

export const ROW_ACTIONS = {
	neutral: 'text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors',
	danger: 'text-[11px] font-medium text-red-600 hover:text-red-700 transition-colors'
};

export const TIER3_TABS = {
	wrapper: 'flex items-center px-3.5 py-2 text-xs font-medium border-b-2 -mb-px transition-colors',
	active: 'text-blue-600 border-blue-600',
	inactive: 'text-slate-400 border-transparent hover:text-slate-600',
	// A tab that opens a menu of further tabs: the Switcher Dropdown panel, at tab text size
	menuChevron: 'w-3 h-3 ml-1 transition-transform',
	menuPanel: 'absolute top-full left-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-50 py-1 min-w-[200px]',
	menuItem: 'w-full text-left px-4 py-2 text-xs transition-colors',
	menuItemActive: 'bg-slate-100 font-semibold text-slate-800',
	menuItemInactive: 'text-slate-600 hover:bg-slate-50'
};

export const TOGGLE_SWITCH = {
	wrapper: 'relative inline-flex items-center gap-1.5 shrink-0 pl-1 pr-2 py-0.5 rounded-md hover:bg-slate-50 transition-colors',
	track: 'relative inline-block h-4 w-7 rounded-full transition-colors',
	trackActive: 'bg-blue-600',
	trackInactive: 'bg-slate-300',
	knob: 'absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform',
	knobActive: 'translate-x-3',
	knobInactive: 'translate-x-0',
	label: 'text-[11px] text-slate-600 select-none'
};

/** The empty state for a list the user fills (DESIGN_SYSTEM.md § 15, with its hint exception). */
export const EMPTY_HINT = 'text-[10px] text-slate-300 italic';

/** tokens.md search_filter (DESIGN_SYSTEM.md § 14), shown at 5 or more items and while a query is typed. */
export const SEARCH_FILTER = {
	wrapper: 'mt-1 relative',
	icon: 'absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none',
	input: 'w-full pl-6 pr-6 py-1 text-[11px] border rounded bg-white focus:ring-1 focus:ring-blue-400 focus:border-blue-400 outline-none',
	clear: 'absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px]',
	/** The list shows a search field from this many items. */
	threshold: 5
};

/** tokens.md drag_reorder (DESIGN_SYSTEM.md § Drag-and-Drop Reordering). */
export const DRAG_REORDER = {
	grip: 'inline-flex items-center justify-center w-5 shrink-0 text-[10px] text-slate-400 hover:text-slate-600 cursor-grab select-none',
	row: 'relative group/drag',
	dragging: 'opacity-30',
	dropBefore: 'border-t-2 border-t-blue-500',
	dropAfter: 'border-b-2 border-b-blue-500',
	/** A column dragged sideways. */
	dropLeft: 'border-l-2 !border-l-blue-500',
	dropRight: 'border-r-2 !border-r-blue-500'
};

/**
 * tokens.md concept_map: the Map in the Blue Book's style. The hex values
 * are the book's own, not entity colours (DESIGN_SYSTEM.md § 18).
 */
export const CONCEPT_MAP = {
	canvas: 'bg-white',
	note: { size: 88, fill: '#a8d8ff', rx: 1, tiltMaxDeg: 3 },
	noteShadow: { dx: 1.5, dy: 2, blur: 2, color: '#000000', opacity: 0.25 },
	noteFold: { fill: '#9ac7eb', size: 17 },
	notePin: { fill: '#666666', r: 3 },
	noteLabel: { fontFamily: "'Caveat Brush', 'Comic Sans MS', cursive", fill: '#2a2a2a', sizeMax: 20, sizeMin: 11, maxLines: 3 },
	domainCard: { fill: '#fbf8ef', stroke: '#d8d2c4', strokeWidth: 1.2, rx: 3, opacity: 0.2, tiltMaxDeg: 0.8 },
	domainShadow: { dx: 1, dy: 3, blur: 3, color: '#3c321e', opacity: 0.3 },
	domainTape: { fill: '#e8dcb4', width: 70, height: 22 },
	domainRule: { stroke: '#4ca5dc', strokeWidth: 1.5 },
	domainTitle: { fontFamily: "'Comic Sans MS', 'Comic Neue', 'Chalkboard SE', cursive", fontWeight: 700, size: 22, fill: '#33302a', opacity: 0.45 },
	relationshipLine: { stroke: '#1bb31b', strokeWidth: 1.5, bend: 0.12 },
	relationshipLabel: { fontFamily: "'Caveat Brush', 'Comic Sans MS', cursive", size: 13, fill: '#2a2a2a', backing: '#ffffff', backingOpacity: 0.85, rx: 3 },
	/** SVG attributes, not a class, so an exported SVG keeps them. The family is the app's body font. */
	eventLabel: { fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", size: 10, fontWeight: 500 },
	selected: { noteStroke: '#4ca5dc', noteStrokeWidth: 2, diamondStrokeWidth: 2.5, sheetStroke: '#4ca5dc', sheetStrokeWidth: 2 },
	/** Export SVG: space round everything drawn, and the page behind it. */
	picture: { padding: 40, background: '#ffffff' }
};

/**
 * tokens.md event_matrix: the Model as a Business Event Matrix, in the BEM
 * app's own table classes and words. Bands are Domains or, grouped by 7W's,
 * the BEM's 7W bands (DESIGN_SYSTEM.md § 18).
 */
export const EVENT_MATRIX = {
	wrapper: 'overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm',
	table: 'w-auto min-w-full border-collapse text-sm',
	cornerHeader: 'sticky left-0 z-20 bg-slate-100 text-slate-600 px-4 py-2 text-left min-w-[220px] border-r border-slate-200 text-[10px] font-semibold uppercase tracking-wider',
	countHeader: 'bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase tracking-wider px-3 py-2 whitespace-nowrap border-r border-slate-200',
	band: 'text-[11px] font-bold uppercase tracking-wider px-3 py-2 text-center whitespace-nowrap border-r',
	bandDomain: 'bg-violet-50 text-violet-600 border-violet-200',
	bandNoDomain: 'bg-slate-50 text-slate-500 border-slate-200',
	conceptHeader: 'px-2 py-2 text-xs font-semibold whitespace-nowrap border-r border-t-2',
	conceptHeaderDomain: 'bg-violet-50 text-violet-600 border-violet-200 border-t-violet-600',
	conceptHeaderNoDomain: 'bg-slate-50 text-slate-500 border-slate-200 border-t-slate-400',
	row: 'hover:bg-blue-50/50 transition-colors border-b border-slate-100',
	eventCell: 'sticky left-0 z-10 bg-white px-4 py-2 text-left text-xs font-semibold text-slate-800 border-r border-slate-200',
	countCell: 'text-center text-xs font-semibold px-3 py-2 border-r border-slate-100',
	countOk: 'text-slate-700',
	/** An Event with nothing attached, the Core Business Events hint. */
	countWarning: 'text-amber-600',
	markCell: 'relative p-0 w-[60px] min-w-[60px] border-r border-slate-100',
	/** Fills the cell, so a click anywhere in it marks or unmarks it. */
	markButton: 'absolute inset-0 flex items-center justify-center hover:bg-blue-100/60 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500',
	/** ✓, the BEM's check mark. */
	check: 'text-emerald-500 text-base',
	summaryRow: 'bg-slate-50 border-t-2 border-slate-300',
	summaryLabel: 'sticky left-0 z-10 bg-slate-50 px-4 py-2 text-left font-bold text-xs uppercase tracking-wider text-slate-500 border-r border-slate-200',
	summaryCell: 'text-center text-xs font-semibold text-slate-700 px-3 py-2 border-r border-slate-200',
	/** ✭, the Event is also this Concept, the BEM's star. */
	star: 'text-amber-500 text-lg',
	/** The Event's place in the Core Business Events order. */
	rowNumber: 'inline-flex items-center justify-end w-4 shrink-0 text-[10px] text-slate-400 font-mono select-none',
	/** A row or column name: one click opens the Details editor. */
	nameButton: 'text-left cursor-pointer hover:underline decoration-dotted underline-offset-2',
	/** The ◂ that collapses a band. */
	bandToggle: 'ml-1 text-[9px] opacity-40 hover:opacity-80 transition-opacity cursor-pointer',
	/** A collapsed band, a 28px strip with its name and count. */
	bandCollapsed: 'text-[11px] font-bold uppercase tracking-wider px-1 py-2 text-center border-r cursor-pointer hover:brightness-95 transition-all [writing-mode:vertical-lr] w-7 min-w-7',
	collapsedCell: 'w-7 min-w-7 border-r border-slate-100',
	/** ⠿ before the name of a Concept column or a Domain band. */
	columnGrip: 'inline-flex items-center justify-center w-3 mr-1 text-[10px] text-slate-400 hover:text-slate-600 cursor-grab select-none',
	/** A Concept's or Domain's details, on hover over its header. */
	hoverCard: 'fixed z-50 w-60 pointer-events-none bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2.5 text-[11px] leading-relaxed text-slate-700',
	hoverCardTitle: 'font-semibold text-slate-800 mb-1',
	hoverCardLabel: 'text-[10px] text-slate-400 uppercase tracking-wider',
	/** Grouped by 7W's: the BEM's band colours. */
	wBands: {
		'who': { band: 'bg-green-50 text-green-600 border-green-200', header: 'bg-green-50 text-green-600 border-green-200 border-t-green-600' },
		'what': { band: 'bg-blue-50 text-blue-600 border-blue-200', header: 'bg-blue-50 text-blue-600 border-blue-200 border-t-blue-600' },
		'when': { band: 'bg-amber-50 text-amber-600 border-amber-200', header: 'bg-amber-50 text-amber-600 border-amber-200 border-t-amber-600' },
		'where': { band: 'bg-cyan-50 text-cyan-600 border-cyan-200', header: 'bg-cyan-50 text-cyan-600 border-cyan-200 border-t-cyan-600' },
		'why': { band: 'bg-purple-50 text-purple-500 border-purple-200', header: 'bg-purple-50 text-purple-500 border-purple-200 border-t-purple-500' },
		'how': { band: 'bg-gray-50 text-gray-500 border-gray-200', header: 'bg-gray-50 text-gray-500 border-gray-200 border-t-gray-500' },
		'how many': { band: 'bg-orange-50 text-orange-500 border-orange-200', header: 'bg-orange-50 text-orange-500 border-orange-200 border-t-orange-500' }
	} as Record<W, { band: string; header: string }>
};

/**
 * tokens.md role_matrix: the Role Matrix page's marks, person headers and
 * Domain rows. The rest of that page takes EVENT_MATRIX (DESIGN_SYSTEM.md
 * § 18 Role Matrix).
 */
export const ROLE_MATRIX = {
	/** EVENT_MATRIX.wrapper, but as wide as the table, since a Model has few people. */
	wrapper: 'w-fit max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm',
	/** EVENT_MATRIX.table without min-w-full, so a few people columns do not stretch the Concept column. */
	table: 'w-auto border-collapse text-sm',
	/** Fills the read-only cell, so its hover reads anywhere in it. */
	mark: 'absolute inset-0 flex items-center justify-center gap-1 cursor-default',
	/** T, told a story the Concept came from. */
	told: 'text-xs font-bold text-emerald-600',
	/** S, a Stakeholder of a story the Concept came from. */
	stakeholder: 'text-xs font-bold text-sky-600',
	/** A person's column header: their name, often a role title. Wraps, so a long one stays narrow. */
	personHeader:
		'px-3 py-2 text-xs font-semibold text-center align-bottom min-w-[110px] border-r border-t-2 bg-slate-50 text-slate-700 border-slate-200 border-t-slate-400',
	/** A Domain row's name, in view when the table scrolls sideways. Colours from EVENT_MATRIX.bandDomain or bandNoDomain. */
	bandRowLabel: 'sticky left-0 z-10 px-4 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider whitespace-nowrap border-r border-b',
	/** The rest of a Domain row, across the people columns. */
	bandRowFill: 'border-b'
};
