import React, { useState, useEffect, useRef } from 'react';
import {
  X, Settings, Cpu, Radio, RotateCcw, Check, Sparkles, Sliders,
  Layers, Crosshair, Palette, Target, Waves, Building2, TreePine, Satellite, ShieldCheck, Sun,
  Download, Upload
} from 'lucide-react';
import { MISSION_PRESETS, DEFAULT_ADVANCED_SETTINGS } from '../data/defaultSettings';

export default function AdvancedSettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) {
  const [activeTab, setActiveTab] = useState('presets'); // 'presets', 'agent', 'sar', 'change', 'grounding', 'radiometry'
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);
  const [localSettings, setLocalSettings] = useState({
    ...DEFAULT_ADVANCED_SETTINGS,
    ...(settings || {})
  });

  useEffect(() => {
    setLocalSettings({
      ...DEFAULT_ADVANCED_SETTINGS,
      ...(settings || {})
    });
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handlePresetSelect = (preset) => {
    const updated = {
      ...DEFAULT_ADVANCED_SETTINGS,
      ...preset.settings,
      activePresetId: preset.id
    };
    setLocalSettings(updated);
    onUpdateSettings(updated);
  };

  const handleFieldChange = (key, value) => {
    const updated = {
      ...localSettings,
      [key]: value,
      activePresetId: 'custom'
    };
    setLocalSettings(updated);
    onUpdateSettings(updated);
  };

  const handleMultiFieldChange = (patch) => {
    const updated = {
      ...localSettings,
      ...patch,
      activePresetId: 'custom'
    };
    setLocalSettings(updated);
    onUpdateSettings(updated);
  };

  const handleReset = () => {
    setLocalSettings(DEFAULT_ADVANCED_SETTINGS);
    onUpdateSettings(DEFAULT_ADVANCED_SETTINGS);
    setImportStatus('Defaults restored');
  };

  const handleExportProfile = () => {
    const blob = new Blob([JSON.stringify(localSettings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `satquery_profile_${localSettings.activePresetId || 'custom'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProfile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const merged = { ...DEFAULT_ADVANCED_SETTINGS, ...parsed };
        setLocalSettings(merged);
        onUpdateSettings(merged);
        setImportStatus('Profile imported successfully');
      } catch (err) {
        setImportStatus('Invalid JSON profile file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentPresetName = MISSION_PRESETS.find(p => p.id === localSettings.activePresetId)?.name || 'Custom Configuration';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel-glow w-full max-w-4xl max-h-[90vh] rounded-2xl border border-cyan-500/30 flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center border border-cyan-400/40 shadow-lg shadow-cyan-500/20">
              <Settings className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-wide text-slate-100">
                  Advanced Engine & Sensor Settings
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-bold">
                  {currentPresetName}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Calibrate remote sensing specialist algorithms, SAR thresholds, and agentic orchestration
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800/80 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 overflow-x-auto text-xs font-semibold scrollbar-none">
          <button
            onClick={() => setActiveTab('presets')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'presets'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Mission Presets</span>
          </button>

          <button
            onClick={() => setActiveTab('agent')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'agent'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>AI Orchestration & VLM</span>
          </button>

          <button
            onClick={() => setActiveTab('sar')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'sar'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-4 h-4 text-indigo-400" />
            <span>Optical–SAR Fusion</span>
          </button>

          <button
            onClick={() => setActiveTab('change')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'change'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4 text-rose-400" />
            <span>Bi-Temporal CVA</span>
          </button>

          <button
            onClick={() => setActiveTab('grounding')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'grounding'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Target className="w-4 h-4 text-emerald-400" />
            <span>Grounding & Visuals</span>
          </button>

          <button
            onClick={() => setActiveTab('radiometry')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'radiometry'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Radiometry & Spectral</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-200">
          
          {/* TAB 1: MISSION PRESETS */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>Preconfigured Satellite Mission Scenarios</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Instantly tune optical spectral weights, radar backscatter thresholds, and CVA change sensitivity for specific operational domains.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                {MISSION_PRESETS.map((p) => {
                  const isSelected = localSettings.activePresetId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => handlePresetSelect(p)}
                      className={`cursor-pointer rounded-xl p-4 border transition flex flex-col justify-between ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-100 text-sm flex items-center gap-2">
                            {p.name}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold flex items-center gap-1">
                              <Check className="w-3 h-3" /> Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          {p.description}
                        </p>
                      </div>

                      <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="text-cyan-400">{p.badge}</span>
                        <span className="text-slate-500">CVA: {p.settings.change_percentile}% | Opt/SAR: {Math.round(p.settings.optical_weight*100)}/{Math.round(p.settings.sar_weight*100)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: AI ORCHESTRATION & VLM */}
          {activeTab === 'agent' && (
            <div className="space-y-5">
              {/* Forced Tool Routing Override */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-bold text-slate-100 block text-xs">Orchestration Mode</span>
                    <span className="text-slate-400 text-[11px]">
                      Allow autonomous query classification or force a specific specialist tool pipeline.
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                    {localSettings.forced_tool === 'AUTO' ? 'Auto-Orchestrating' : 'Enforced Tool'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  {[
                    { id: 'AUTO', label: '🤖 Auto Agentic Routing' },
                    { id: 'SINGLE_VQA', label: '❓ Force RS-VQA' },
                    { id: 'SINGLE_CAPTION', label: '📝 Force Scene Caption' },
                    { id: 'SINGLE_GROUNDING', label: '🎯 Force Region Grounding' },
                    { id: 'BITEMPORAL_CHANGE', label: '🔄 Force Change CVA' },
                    { id: 'CROSSMODAL_FUSION', label: '📡 Force Optical-SAR' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleFieldChange('forced_tool', item.id)}
                      className={`py-2 px-2.5 rounded-lg border text-[11px] font-semibold transition text-left truncate ${
                        localSettings.forced_tool === item.id
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vision-Language Backbone */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-100 block text-xs">Domain Representation Backbone</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'bigearthnet', label: 'BigEarthNet-Adapted', desc: 'Corine 19-class multispectral & SAR representations' },
                    { id: 'remoteclip', label: 'RemoteCLIP Embeddings', desc: 'Deep vision-language RS semantic space' },
                    { id: 'geochat_vlm', label: 'GeoChat Multi-task', desc: 'Adapted multi-sensor spatial reasoning' }
                  ].map((bb) => (
                    <div
                      key={bb.id}
                      onClick={() => handleFieldChange('rs_backbone', bb.id)}
                      className={`cursor-pointer p-3 rounded-lg border transition ${
                        localSettings.rs_backbone === bb.id
                          ? 'bg-cyan-950/40 border-cyan-500/60 text-slate-100'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-bold block text-[11px] text-cyan-300">{bb.label}</span>
                      <span className="text-[10px] text-slate-400 mt-1 block leading-tight">{bb.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Response Granularity & Confidence */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 block text-xs">Response Style</span>
                  <select
                    value={localSettings.response_style}
                    onChange={(e) => handleFieldChange('response_style', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="technical_scientific">Technical & Scientific (Band Math, GSD, Radar dB)</option>
                    <option value="standard">Standard Analytical</option>
                    <option value="concise_executive">Concise Executive Brief</option>
                  </select>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-100 text-xs">Minimum Confidence Gate</span>
                    <span className="font-mono text-cyan-400 font-bold">{Math.round(localSettings.min_confidence * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="99"
                    value={Math.round(localSettings.min_confidence * 100)}
                    onChange={(e) => handleFieldChange('min_confidence', Number(e.target.value) / 100)}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>50% (Permissive)</span>
                    <span>85% (Optimal)</span>
                    <span>99% (Strict)</span>
                  </div>
                </div>
              </div>

              {/* Automatic Spectral & Footprint Enrichment */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-slate-100 text-xs block">Auto-Spectral Index & Footprint Enrichment</span>
                  <span className="text-slate-400 text-[11px]">
                    Automatically compute NDVI/NDWI/SAR dB statistics and physical scene footprint (hectares) on every query.
                  </span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={localSettings.auto_spectral_enrichment !== false}
                    onChange={(e) => handleFieldChange('auto_spectral_enrichment', e.target.checked)}
                    className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-cyan-300">Enabled</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: OPTICAL-SAR FUSION */}
          {activeTab === 'sar' && (
            <div className="space-y-5">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
                <div>
                  <h4 className="font-bold text-slate-100 text-xs">Cross-Modal Sensor Fusion Blend Ratio</h4>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Modulate the spectral color dominance vs synthetic aperture radar microwave penetration in the composite visualization.
                  </p>
                </div>

                <div className="space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800">
                  <div className="flex justify-between font-mono text-xs font-bold">
                    <span className="text-cyan-400">Optical: {Math.round(localSettings.optical_weight * 100)}%</span>
                    <span className="text-indigo-400">SAR Radar: {Math.round(localSettings.sar_weight * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(localSettings.optical_weight * 100)}
                    onChange={(e) => {
                      const opt = Number(e.target.value) / 100;
                      const sar = 1.0 - opt;
                      handleMultiFieldChange({
                        optical_weight: Number(opt.toFixed(2)),
                        sar_weight: Number(sar.toFixed(2))
                      });
                    }}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>100% Optical Reflectance</span>
                    <span>Balanced 50/50</span>
                    <span>100% SAR Backscatter</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs">SAR Speckle Filter</span>
                  <select
                    value={localSettings.speckle_filter}
                    onChange={(e) => handleFieldChange('speckle_filter', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="none">Raw (No filter)</option>
                    <option value="lee">Lee Spatial Filter (3x3 Adaptive)</option>
                    <option value="frost">Frost Exponential Filter</option>
                    <option value="median">Median Speckle Filter</option>
                  </select>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs">Radar Amplitude Scaling</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleFieldChange('sar_scale', 'db')}
                      className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold transition ${
                        localSettings.sar_scale === 'db'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      Logarithmic (dB scale)
                    </button>
                    <button
                      onClick={() => handleFieldChange('sar_scale', 'linear')}
                      className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold transition ${
                        localSettings.sar_scale === 'linear'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      Linear Intensity
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-100 text-xs block">SAR Double-Bounce Threshold Percentile</span>
                    <span className="text-slate-400 text-[11px]">Backscatter cutoff percentile for isolating structural built-up targets.</span>
                  </div>
                  <span className="font-mono text-indigo-400 font-bold">{localSettings.sar_bright_thresh_p ?? 75}th %</span>
                </div>
                <input
                  type="range"
                  min="55"
                  max="92"
                  value={localSettings.sar_bright_thresh_p ?? 75}
                  onChange={(e) => handleFieldChange('sar_bright_thresh_p', Number(e.target.value))}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>55% (Broad Built-up Recall)</span>
                  <span>75% (Balanced)</span>
                  <span>92% (Dense Urban Core Only)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs block">Optical–SAR Fusion Transform</span>
                  <div className="space-y-1.5">
                    {[
                      { id: 'weighted_blend', label: 'Linear Weighted Composite', desc: 'Balanced additive RGB + radar amplitude blend' },
                      { id: 'hsv_intensity', label: 'HSV/IHS Radar Intensity', desc: 'Preserves optical hue/saturation, injects SAR structure into Luminance' },
                      { id: 'brovey_pansharpen', label: 'Brovey Ratio Modulation', desc: 'Crisp urban & edge sharpening via spectral ratio scaling' }
                    ].map((fm) => (
                      <button
                        key={fm.id}
                        onClick={() => handleFieldChange('fusion_mode', fm.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition ${
                          (localSettings.fusion_mode || 'weighted_blend') === fm.id
                            ? 'bg-indigo-950/40 border-indigo-500/60 text-indigo-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="font-bold text-[11px] block">{fm.label}</span>
                        <span className="text-[10px] text-slate-400 block leading-tight">{fm.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-100 text-xs">Water Specular SAR Gate</span>
                      <span className="font-mono text-cyan-400 font-bold">{localSettings.water_sar_percentile ?? 20}th %</span>
                    </div>
                    <p className="text-slate-400 text-[11px] mt-1">
                      Low-backscatter specular reflection threshold percentile for hydrological delineation.
                    </p>
                  </div>
                  <div className="space-y-2 pt-2">
                    <input
                      type="range"
                      min="10"
                      max="40"
                      value={localSettings.water_sar_percentile ?? 20}
                      onChange={(e) => handleFieldChange('water_sar_percentile', Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>10% (Deep Open Water)</span>
                      <span>20% (Balanced)</span>
                      <span>40% (Flood / Wet Soil)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BI-TEMPORAL CHANGE DETECTION */}
          {activeTab === 'change' && (
            <div className="space-y-5">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-100 text-xs">Change Vector Analysis (CVA) Sensitivity</span>
                    <p className="text-slate-400 text-[11px]">
                      Percentile threshold for classifying spatial difference magnitude as valid surface change.
                    </p>
                  </div>
                  <span className="font-mono text-rose-400 text-sm font-black">{localSettings.change_percentile}th %</span>
                </div>

                <input
                  type="range"
                  min="60"
                  max="95"
                  value={localSettings.change_percentile}
                  onChange={(e) => handleFieldChange('change_percentile', Number(e.target.value))}
                  className="w-full accent-rose-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>60% (High Recall / More Sensitive)</span>
                  <span>80% (Balanced Baseline)</span>
                  <span>95% (High Precision / Extreme Change Only)</span>
                </div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-100 text-xs">Continuous Change Heatmap Colormap</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'inferno', label: 'Inferno', preview: 'from-black via-purple-600 to-yellow-400' },
                    { id: 'turbo', label: 'Turbo', preview: 'from-blue-600 via-green-500 to-red-600' },
                    { id: 'jet', label: 'Jet', preview: 'from-blue-700 via-yellow-400 to-red-600' },
                    { id: 'magma', label: 'Magma', preview: 'from-black via-pink-600 to-amber-200' },
                    { id: 'viridis', label: 'Viridis', preview: 'from-indigo-900 via-teal-500 to-yellow-400' }
                  ].map((cmItem) => (
                    <div
                      key={cmItem.id}
                      onClick={() => handleFieldChange('change_colormap', cmItem.id)}
                      className={`cursor-pointer p-2.5 rounded-lg border text-center transition ${
                        localSettings.change_colormap === cmItem.id
                          ? 'bg-rose-950/40 border-rose-500/60 text-rose-300 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className={`w-full h-3 rounded-full bg-gradient-to-r ${cmItem.preview} mb-1.5`} />
                      <span className="text-[11px] block">{cmItem.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-100 text-xs block">Change Vector Mathematical Operator</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'cva_euclidean', label: 'Euclidean CVA', desc: 'Standard L2 multi-band magnitude delta' },
                    { id: 'cosine_angle', label: 'Spectral Angle (SAM)', desc: 'Illumination & shadow invariant cosine diff' },
                    { id: 'log_ratio', label: 'Log-Ratio Intensity', desc: 'Multiplicative noise resilient (SAR / Flood)' }
                  ].map((cm) => (
                    <div
                      key={cm.id}
                      onClick={() => handleFieldChange('change_method', cm.id)}
                      className={`cursor-pointer p-3 rounded-lg border transition ${
                        (localSettings.change_method || 'cva_euclidean') === cm.id
                          ? 'bg-rose-950/40 border-rose-500/60 text-slate-100'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-bold block text-[11px] text-rose-300">{cm.label}</span>
                      <span className="text-[10px] text-slate-400 mt-1 block leading-tight">{cm.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs block">Morphological Denoising Kernel</span>
                  <div className="flex gap-2">
                    {[
                      { k: 1, label: '1×1 Raw' },
                      { k: 3, label: '3×3 Majority' },
                      { k: 5, label: '5×5 Heavy' }
                    ].map((opt) => (
                      <button
                        key={opt.k}
                        onClick={() => handleFieldChange('change_noise_kernel', opt.k)}
                        className={`flex-1 py-2 px-2 rounded-lg border text-xs font-semibold transition ${
                          Number(localSettings.change_noise_kernel ?? 3) === opt.k
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-100 text-xs">Mask Overlay Opacity</span>
                    <span className="font-mono text-rose-400 font-bold">{Math.round(Number(localSettings.change_overlay_alpha ?? 0.45) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="85"
                    value={Math.round(Number(localSettings.change_overlay_alpha ?? 0.45) * 100)}
                    onChange={(e) => handleFieldChange('change_overlay_alpha', Number((Number(e.target.value) / 100).toFixed(2)))}
                    className="w-full accent-rose-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>20% Subtle</span>
                    <span>45% Clear</span>
                    <span>85% Bold</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: GROUNDING & VISUALS */}
          {activeTab === 'grounding' && (
            <div className="space-y-5">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-100 text-xs">Text-Guided Bounding Box Highlight Color</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'gold', label: 'Solar Gold', color: '#ffb703', border: 'border-amber-400' },
                    { id: 'cyan', label: 'Cyber Cyan', color: '#00f5d4', border: 'border-cyan-400' },
                    { id: 'emerald', label: 'Radar Emerald', color: '#06d6a0', border: 'border-emerald-400' },
                    { id: 'crimson', label: 'Thermal Crimson', color: '#ef233c', border: 'border-rose-400' }
                  ].map((col) => (
                    <div
                      key={col.id}
                      onClick={() => handleFieldChange('box_color', col.id)}
                      className={`cursor-pointer p-3 rounded-lg border flex items-center gap-2.5 transition ${
                        localSettings.box_color === col.id
                          ? 'bg-slate-900 border-cyan-400 text-slate-100 shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: col.color }} />
                      <span className="font-semibold text-xs">{col.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-100 text-xs">Intersection-over-Union (IoU) Gate</span>
                    <span className="font-mono text-cyan-400 font-bold">{localSettings.iou_threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="80"
                    value={Math.round(localSettings.iou_threshold * 100)}
                    onChange={(e) => handleFieldChange('iou_threshold', Number(e.target.value) / 100)}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>0.20 (High Recall)</span>
                    <span>0.50 (Standard)</span>
                    <span>0.80 (Strict)</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="font-bold text-slate-100 text-xs block">Interface HUD & Execution Trace</span>
                    <span className="text-slate-400 text-[11px]">Control geospatial crosshair coordinates and automatic execution trace expansion.</span>
                  </div>
                  <div className="space-y-2.5">
                    <label className="flex items-center gap-2 cursor-pointer w-fit">
                      <input
                        type="checkbox"
                        checked={localSettings.coordinate_crosshair}
                        onChange={(e) => handleFieldChange('coordinate_crosshair', e.target.checked)}
                        className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-200">Interactive [X, Y] Coordinate Crosshair</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer w-fit">
                      <input
                        type="checkbox"
                        checked={localSettings.trace_auto_expand !== false}
                        onChange={(e) => handleFieldChange('trace_auto_expand', e.target.checked)}
                        className="w-4 h-4 rounded accent-emerald-400 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-200">Auto-Expand Auditable Execution Trace</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer w-fit">
                      <input
                        type="checkbox"
                        checked={localSettings.show_detection_labels !== false}
                        onChange={(e) => handleFieldChange('show_detection_labels', e.target.checked)}
                        className="w-4 h-4 rounded accent-amber-400 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-200">Show Confidence Tags on Bounding Boxes</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Max Detections, BBox Thickness, GSD & Coordinate Format */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-100 text-xs">Max Detections Cap</span>
                    <span className="font-mono text-emerald-400 font-bold">{localSettings.max_detections ?? 10}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={localSettings.max_detections ?? 10}
                    onChange={(e) => handleFieldChange('max_detections', Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Top 1</span>
                    <span>10</span>
                    <span>25 Max</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs block">BBox Stroke Width</span>
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {[1, 2, 3, 5].map((px) => (
                      <button
                        key={px}
                        onClick={() => handleFieldChange('bbox_thickness', px)}
                        className={`py-2 rounded-lg border text-xs font-mono font-bold transition ${
                          Number(localSettings.bbox_thickness ?? 3) === px
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}
                      >
                        {px}px
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs block">Sensor GSD & Coord HUD</span>
                  <select
                    value={Number(localSettings.gsd_meters ?? 2.5)}
                    onChange={(e) => handleFieldChange('gsd_meters', Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 text-[11px] focus:outline-none focus:border-cyan-500"
                  >
                    <option value={0.65}>0.65m (Cartosat-2S HR)</option>
                    <option value={1}>1.0m (Sub-meter Pan)</option>
                    <option value={2.5}>2.5m (Cartosat Standard)</option>
                    <option value={10}>10.0m (Sentinel-2 / BigEarthNet)</option>
                    <option value={30}>30.0m (Landsat-8 OLI)</option>
                  </select>
                  <select
                    value={localSettings.coordinate_format || 'pixel'}
                    onChange={(e) => handleFieldChange('coordinate_format', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 text-[11px] focus:outline-none focus:border-cyan-500"
                  >
                    <option value="pixel">Pixel Grid [X, Y]</option>
                    <option value="meters">Ground Meters Offset [m]</option>
                    <option value="latlon">WGS84 Approx [Lat°, Lon°]</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: RADIOMETRY & SPECTRAL CALIBRATION */}
          {activeTab === 'radiometry' && (
            <div className="space-y-5">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-100 text-xs block">Radiometric Contrast Stretch</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'percentile_2_98', label: '2–98% Linear Stretch', desc: 'Clips extreme atmospheric outliers for crisp natural contrast' },
                    { id: 'histogram_eq', label: 'Histogram Equalization', desc: 'Maximizes local structural contrast across shaded zones' },
                    { id: 'minmax', label: 'Min-Max Full Range', desc: 'Preserves full min-to-max dynamic range without clipping' },
                    { id: 'raw', label: 'Raw Radiometric Values', desc: 'Unstretched direct pixel DN mapping' }
                  ].map((cs) => (
                    <div
                      key={cs.id}
                      onClick={() => handleFieldChange('contrast_stretch', cs.id)}
                      className={`cursor-pointer p-3 rounded-lg border transition ${
                        (localSettings.contrast_stretch || 'percentile_2_98') === cs.id
                          ? 'bg-amber-950/30 border-amber-500/60 text-slate-100'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-bold block text-xs text-amber-300">{cs.label}</span>
                      <span className="text-[10px] text-slate-400 mt-1 block">{cs.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-100 text-xs">Display Gamma Correction</span>
                    <span className="font-mono text-amber-400 font-bold">{Number(localSettings.gamma_correction ?? 1.0).toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="220"
                    step="5"
                    value={Math.round(Number(localSettings.gamma_correction ?? 1.0) * 100)}
                    onChange={(e) => handleFieldChange('gamma_correction', Number((Number(e.target.value) / 100).toFixed(2)))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>0.50 (Dark / Shadows)</span>
                    <span>1.00 (Linear)</span>
                    <span>2.20 (Bright Lift)</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-100 text-xs block">NDVI / Spectral Overlay Colormap</span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 pt-1">
                    {[
                      { id: 'viridis', label: 'Viridis', preview: 'from-indigo-900 via-teal-500 to-yellow-400' },
                      { id: 'rdylgn', label: 'RdYlGn', preview: 'from-red-600 via-yellow-300 to-green-600' },
                      { id: 'plasma', label: 'Plasma', preview: 'from-indigo-900 via-pink-500 to-yellow-300' },
                      { id: 'cividis', label: 'Cividis', preview: 'from-blue-950 via-slate-500 to-yellow-400' },
                      { id: 'spectral', label: 'Spectral', preview: 'from-red-600 via-green-400 to-blue-600' }
                    ].map((cmItem) => (
                      <div
                        key={cmItem.id}
                        onClick={() => handleFieldChange('spectral_colormap', cmItem.id)}
                        className={`cursor-pointer p-2 rounded-lg border text-center transition ${
                          (localSettings.spectral_colormap || 'viridis') === cmItem.id
                            ? 'bg-amber-950/40 border-amber-500/60 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className={`w-full h-2.5 rounded-full bg-gradient-to-r ${cmItem.preview} mb-1`} />
                        <span className="text-[10px] block truncate">{cmItem.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition py-1.5 px-2.5 rounded-lg hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              onClick={handleExportProfile}
              className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 transition py-1.5 px-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40"
              title="Download active settings as JSON profile"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Profile</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition py-1.5 px-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40"
              title="Load JSON settings profile"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Profile</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportProfile}
              className="hidden"
            />
            {importStatus && (
              <span className="text-[11px] font-mono text-cyan-300 px-2">{importStatus}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition"
            >
              Apply & Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
