/**
 * SatQuery AI - Advanced Remote Sensing & Engine Settings
 * Defines configuration keys, validation limits, descriptions, and Mission Scenario Presets.
 */

export const MISSION_PRESETS = [
  {
    id: 'standard',
    name: 'Balanced Observation (Default)',
    icon: 'Satellite',
    description: 'Autonomous agentic routing with standard BigEarthNet representations across all modalities.',
    badge: 'Standard EO',
    settings: {
      forced_tool: 'AUTO',
      rs_backbone: 'bigearthnet',
      response_style: 'technical_scientific',
      min_confidence: 0.85,
      change_percentile: 80,
      change_colormap: 'inferno',
      change_method: 'cva_euclidean',
      change_noise_kernel: 3,
      change_overlay_alpha: 0.45,
      optical_weight: 0.6,
      sar_weight: 0.4,
      box_color: 'gold',
      iou_threshold: 0.5,
      speckle_filter: 'none',
      sar_scale: 'db',
      sar_bright_thresh_p: 75,
      contrast_stretch: 'percentile_2_98',
      gamma_correction: 1.0,
      spectral_colormap: 'viridis',
      coordinate_crosshair: true,
      trace_auto_expand: true
    }
  },
  {
    id: 'infrastructure',
    name: 'Urban & Infrastructure Cadastre',
    icon: 'Building2',
    description: 'Enhanced SAR double-bounce radar sensitivity and strict CVA change filtering for urban development.',
    badge: 'Urban / SAR Focus',
    settings: {
      forced_tool: 'AUTO',
      rs_backbone: 'remoteclip',
      response_style: 'technical_scientific',
      min_confidence: 0.90,
      change_percentile: 85,
      change_colormap: 'magma',
      change_method: 'cva_euclidean',
      change_noise_kernel: 3,
      change_overlay_alpha: 0.50,
      optical_weight: 0.45,
      sar_weight: 0.55,
      box_color: 'crimson',
      iou_threshold: 0.6,
      speckle_filter: 'lee',
      sar_scale: 'db',
      sar_bright_thresh_p: 70,
      contrast_stretch: 'histogram_eq',
      gamma_correction: 1.05,
      spectral_colormap: 'plasma',
      coordinate_crosshair: true,
      trace_auto_expand: true
    }
  },
  {
    id: 'disaster',
    name: 'Flood & Disaster Response',
    icon: 'Waves',
    description: 'High-sensitivity water specular radar absorption and vibrant Turbo change colormap for flood mapping.',
    badge: 'Emergency / Flood',
    settings: {
      forced_tool: 'AUTO',
      rs_backbone: 'bigearthnet',
      response_style: 'technical_scientific',
      min_confidence: 0.80,
      change_percentile: 72,
      change_colormap: 'turbo',
      change_method: 'log_ratio',
      change_noise_kernel: 5,
      change_overlay_alpha: 0.60,
      optical_weight: 0.5,
      sar_weight: 0.5,
      box_color: 'cyan',
      iou_threshold: 0.4,
      speckle_filter: 'median',
      sar_scale: 'db',
      sar_bright_thresh_p: 78,
      contrast_stretch: 'minmax',
      gamma_correction: 1.15,
      spectral_colormap: 'spectral',
      coordinate_crosshair: true,
      trace_auto_expand: true
    }
  },
  {
    id: 'agriculture',
    name: 'Agriculture & Forest Phenology',
    icon: 'TreePine',
    description: 'Optical spectral canopy priority (NDVI/FCC) with diffuse volume radar scattering for vegetation health.',
    badge: 'Vegetation / Agritech',
    settings: {
      forced_tool: 'AUTO',
      rs_backbone: 'geochat_vlm',
      response_style: 'technical_scientific',
      min_confidence: 0.85,
      change_percentile: 75,
      change_colormap: 'viridis',
      change_method: 'cosine_angle',
      change_noise_kernel: 3,
      change_overlay_alpha: 0.40,
      optical_weight: 0.75,
      sar_weight: 0.25,
      box_color: 'emerald',
      iou_threshold: 0.45,
      speckle_filter: 'frost',
      sar_scale: 'linear',
      sar_bright_thresh_p: 80,
      contrast_stretch: 'percentile_2_98',
      gamma_correction: 1.1,
      spectral_colormap: 'rdylgn',
      coordinate_crosshair: true,
      trace_auto_expand: true
    }
  },
  {
    id: 'high_sensitivity',
    name: 'Target Grounding & Pinpoint Delineation',
    icon: 'Target',
    description: 'Low IoU thresholds, high bounding box recall, and neon cyber highlighting for small objects.',
    badge: 'High Recall Grounding',
    settings: {
      forced_tool: 'SINGLE_GROUNDING',
      rs_backbone: 'remoteclip',
      response_style: 'standard',
      min_confidence: 0.75,
      change_percentile: 80,
      change_colormap: 'jet',
      change_method: 'cva_euclidean',
      change_noise_kernel: 1,
      change_overlay_alpha: 0.55,
      optical_weight: 0.6,
      sar_weight: 0.4,
      box_color: 'cyan',
      iou_threshold: 0.35,
      speckle_filter: 'none',
      sar_scale: 'db',
      sar_bright_thresh_p: 75,
      contrast_stretch: 'histogram_eq',
      gamma_correction: 1.2,
      spectral_colormap: 'cividis',
      coordinate_crosshair: true,
      trace_auto_expand: true
    }
  }
];

export const DEFAULT_ADVANCED_SETTINGS = {
  ...MISSION_PRESETS[0].settings,
  activePresetId: 'standard'
};
