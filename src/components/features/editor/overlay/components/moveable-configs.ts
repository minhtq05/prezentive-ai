import DimensionViewable from "@/components/ui/dimension-viewable";
import type { MoveableProps } from "react-moveable";

const COMMON_MOVEABLE_CONFIGS: Partial<MoveableProps> = {
  draggable: true,
  edgeDraggable: true,
  throttleDrag: 1,

  startDragRotate: 0,
  throttleDragRotate: 0,
  zoom: 1.5,

  resizable: true,
  throttleResize: 1,

  snappable: true,
  isDisplaySnapDigit: true,
  isDisplayInnerSnapDigit: false,
  snapGap: true,
  snapDirections: {
    top: true,
    left: true,
    bottom: true,
    right: true,
    center: true,
    middle: true,
  },
  elementSnapDirections: {
    top: true,
    left: true,
    bottom: true,
    right: true,
    center: true,
    middle: true,
  },
  snapHorizontalThreshold: 10,
  snapVerticalThreshold: 10,
  // maxSnapElementGuidelineDistance: 200,

  verticalGuidelines: [0, 320, 960, 1600, 1920],
  horizontalGuidelines: [0, 180, 540, 900, 1080],

  checkInput: true,

  origin: false,

  ables: [DimensionViewable],
  props: {
    dimensionViewable: true,
  },

  className: "moveable-styling",

  linePadding: 16,
};

export const MOVEABLE_TEXT_ELEMENT_CONFIGS: Partial<MoveableProps> = {
  ...COMMON_MOVEABLE_CONFIGS,

  renderDirections: ["e", "w"],
};

export const MOVEABLE_IMAGE_AND_VIDEO_ELEMENT_CONFIGS: Partial<MoveableProps> =
  {
    ...COMMON_MOVEABLE_CONFIGS,

    keepRatio: true,
    renderDirections: ["nw", "n", "ne", "w", "e", "sw", "s", "se"],
  };
