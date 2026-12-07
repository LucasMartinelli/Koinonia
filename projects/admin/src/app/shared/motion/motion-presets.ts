import type { OverlayOptions } from 'primeng/api';

export type KoMotionOptions = NonNullable<OverlayOptions['motionOptions']>;

/** Durações numéricas usadas por APIs JS que não consomem CSS custom properties. Mantidas em paridade com tokens.shared.json. */
export const KO_MOTION_DURATION = {
  instant: 110,
  fast: 190,
  base: 280,
  slow: 440,
  emphasized: 600,
  expressive: 780,
  overlayEnter: 280,
  overlayLeave: 190,
  dialogEnter: 440,
  dialogLeave: 280,
  maskEnter: 280,
  maskLeave: 190,
  countUp: 700
} as const;

/** Movimento padrão de overlays pequenos: selects, popovers, menus e autocomplete. */
export const KO_OVERLAY_MOTION: KoMotionOptions = {
  name: 'ko-overlay',
  type: 'animation',
  duration: { enter: KO_MOTION_DURATION.overlayEnter, leave: KO_MOTION_DURATION.overlayLeave },
  safe: true,
  autoHeight: false,
  autoWidth: false
};

/** Painel de diálogo: presença um pouco maior que overlay, mas ainda operacional. */
export const KO_DIALOG_PANEL_MOTION: KoMotionOptions = {
  name: 'ko-dialog-pop',
  type: 'animation',
  duration: { enter: KO_MOTION_DURATION.dialogEnter, leave: KO_MOTION_DURATION.dialogLeave },
  safe: true,
  autoHeight: false,
  autoWidth: false
};

/** Máscara modal: fade curto, sem deslocamento. */
export const KO_DIALOG_MASK_MOTION: KoMotionOptions = {
  name: 'ko-dialog-mask',
  type: 'animation',
  duration: { enter: KO_MOTION_DURATION.maskEnter, leave: KO_MOTION_DURATION.maskLeave },
  safe: true,
  autoHeight: false,
  autoWidth: false
};
