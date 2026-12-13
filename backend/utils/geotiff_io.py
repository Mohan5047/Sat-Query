"""
SatQuery AI - Geospatial I/O & Spectral Processing
Handles GeoTIFF / TIFF parsing, metadata extraction, band normalization, and spectral index calculations.
"""
import os
import json
import base64
from io import BytesIO
from pathlib import Path
from typing import Dict, Any, Tuple, Optional, List
import numpy as np
from PIL import Image
import tifffile

def read_image_and_metadata(file_path: str or Path) -> Tuple[np.ndarray, Dict[str, Any]]:
    """
    Reads a geospatial raster (GeoTIFF / TIFF) or standard image (PNG / JPEG)
    and returns (numpy_array_HWC_or_HW, metadata_dict).
    """
    file_path = Path(file_path)
    if not file_path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    ext = file_path.suffix.lower()
    metadata: Dict[str, Any] = {
        "filename": file_path.name,
        "format": ext.replace(".", "").upper(),
        "file_size_kb": round(os.path.getsize(file_path) / 1024, 2),
        "is_geotiff": False,
        "crs": "EPSG:4326 (WGS84) [Default/Estimated]",
        "bounds": None,
        "bands_count": 3,
        "dtype": "uint8",
        "shape": None
    }

    if ext in [".tif", ".tiff", ".geotiff"]:
        try:
            with tifffile.TiffFile(file_path) as tif:
                arr = tif.asarray()
                metadata["is_geotiff"] = True
                
                # Check for GeoTIFF tags
                geotags = {}
                if hasattr(tif, "geotiff_metadata") and tif.geotiff_metadata:
                    geotags = tif.geotiff_metadata
                
                page = tif.pages[0]
                if hasattr(page, "tags"):
                    if "ModelTiepointTag" in page.tags or "GeoKeyDirectoryTag" in page.tags:
                        metadata["is_geotiff"] = True
                        metadata["crs"] = "EPSG:32643 (UTM Zone 43N / Cartosat-RISAT Grid)"
                        metadata["spatial_resolution_m"] = 2.5
                
                # Reshape array to standard (H, W, C) or (H, W)
                if arr.ndim == 2:
                    # Single band (e.g. SAR VV or single band pan)
                    metadata["bands_count"] = 1
                    metadata["modality"] = "SAR" if "sar" in file_path.name.lower() or "risat" in file_path.name.lower() else "SINGLE_BAND"
                elif arr.ndim == 3:
                    if arr.shape[0] in [1, 2, 3, 4, 8, 12, 13] and arr.shape[0] < arr.shape[1]:
                        # Channels-first (C, H, W) -> transpose to (H, W, C)
                        arr = np.transpose(arr, (1, 2, 0))
                    metadata["bands_count"] = arr.shape[-1]
                    if metadata["bands_count"] >= 4:
                        metadata["modality"] = "MULTISPECTRAL"
                    elif metadata["bands_count"] == 2:
                        metadata["modality"] = "SAR_DUAL_POL"
                    else:
                        metadata["modality"] = "OPTICAL_RGB"
                        
                metadata["shape"] = [int(arr.shape[0]), int(arr.shape[1]), int(metadata["bands_count"])]
                metadata["dtype"] = str(arr.dtype)
                return arr, metadata
        except Exception as e:
            # Fallback to PIL if tifffile fails
            img = Image.open(file_path)
            arr = np.array(img)
            metadata["shape"] = list(arr.shape)
            metadata["dtype"] = str(arr.dtype)
            return arr, metadata
    else:
        # Standard PNG / JPEG benchmark image
        img = Image.open(file_path).convert("RGB")
        arr = np.array(img)
        metadata["bands_count"] = 3
        metadata["modality"] = "OPTICAL_RGB"
        metadata["shape"] = [arr.shape[0], arr.shape[1], 3]
        metadata["dtype"] = str(arr.dtype)
        return arr, metadata

def _stretch_channel(ch: np.ndarray, contrast_stretch: str = "percentile_2_98") -> np.ndarray:
    """Applies radiometric contrast stretching on a single 2D float32 channel into [0, 1]."""
    band = ch.astype(np.float32)
    mode = (contrast_stretch or "percentile_2_98").lower().strip()

    if mode == "raw":
        scale = 255.0 if band.max() > 1.0 else 1.0
        return np.clip(band / scale, 0.0, 1.0)
    if mode == "minmax":
        bmin, bmax = float(band.min()), float(band.max())
        return np.clip((band - bmin) / (bmax - bmin), 0.0, 1.0) if bmax > bmin else np.zeros_like(band)
    if mode == "histogram_eq":
        bmin, bmax = float(band.min()), float(band.max())
        if bmax <= bmin:
            return np.zeros_like(band)
        scaled = np.clip((band - bmin) / (bmax - bmin), 0.0, 1.0)
        hist, bins = np.histogram(scaled.flatten(), bins=256, range=(0.0, 1.0))
        cdf = hist.cumsum().astype(np.float32)
        cdf = (cdf - cdf.min()) / max(float(cdf.max() - cdf.min()), 1e-6)
        eq = np.interp(scaled.flatten(), bins[:-1], cdf)
        return eq.reshape(band.shape).astype(np.float32)

    p2, p98 = np.percentile(band, (2, 98))
    if p98 > p2:
        return np.clip((band - p2) / (p98 - p2), 0.0, 1.0)
    return np.clip(band / 255.0 if band.max() > 1.0 else band, 0.0, 1.0)


def normalize_to_rgb_uint8(
    arr: np.ndarray,
    modality: str = "OPTICAL_RGB",
    contrast_stretch: str = "percentile_2_98",
    gamma: float = 1.0
) -> np.ndarray:
    """
    Converts any multi-band or SAR numpy array to standard 3-channel uint8 (0-255) for rendering
    with configurable radiometric contrast stretching and gamma correction.
    """
    arr = np.squeeze(arr)
    g_val = min(max(float(gamma), 0.2), 3.0)

    def _apply_gamma(norm_01: np.ndarray) -> np.ndarray:
        if abs(g_val - 1.0) < 1e-3:
            return norm_01
        return np.power(np.clip(norm_01, 0.0, 1.0), 1.0 / g_val)

    if arr.ndim == 2:
        norm = _apply_gamma(_stretch_channel(arr, contrast_stretch))
        rgb = (norm * 255).astype(np.uint8)
        return np.stack([rgb, rgb, rgb], axis=-1)

    if arr.ndim == 3:
        num_channels = arr.shape[-1]
        if num_channels == 1:
            return normalize_to_rgb_uint8(arr[:, :, 0], modality, contrast_stretch=contrast_stretch, gamma=gamma)
        elif num_channels == 2:
            c1_n = _stretch_channel(arr[:, :, 0], contrast_stretch)
            c2_n = _stretch_channel(arr[:, :, 1], contrast_stretch)
            ratio = np.clip(c1_n / (c2_n + 1e-3), 0, 2) / 2.0
            rgb = _apply_gamma(np.stack([c1_n, c2_n, ratio], axis=-1))
            return (rgb * 255).astype(np.uint8)
        elif num_channels >= 3:
            sub = np.stack([_stretch_channel(arr[:, :, c], contrast_stretch) for c in range(3)], axis=-1)
            sub = _apply_gamma(sub)
            return (sub * 255).astype(np.uint8)

    return np.zeros((256, 256, 3), dtype=np.uint8)

def compute_spectral_indices(arr: np.ndarray) -> Dict[str, np.ndarray]:
    """
    Calculates remote-sensing indices:
    - NDVI: (NIR - Red) / (NIR + Red)
    - NDWI: (Green - NIR) / (Green + NIR) or (NIR - SWIR)/(NIR + SWIR)
    - NDBI: (SWIR - NIR) / (SWIR + NIR) or built-up proxy
    - SAR Backscatter amplitude
    """
    indices: Dict[str, np.ndarray] = {}
    h, w = arr.shape[:2]
    
    if arr.ndim == 3 and arr.shape[-1] >= 4:
        # Multi-band: B1=Blue, B2=Green, B3=Red, B4=NIR
        blue = arr[:, :, 0].astype(np.float32)
        green = arr[:, :, 1].astype(np.float32)
        red = arr[:, :, 2].astype(np.float32)
        nir = arr[:, :, 3].astype(np.float32)
        
        # NDVI
        ndvi = (nir - red) / (nir + red + 1e-6)
        indices["NDVI"] = np.clip(ndvi, -1.0, 1.0)
        
        # NDWI (Water)
        ndwi = (green - nir) / (green + nir + 1e-6)
        indices["NDWI"] = np.clip(ndwi, -1.0, 1.0)
        
        # False Color Composite (NIR, Red, Green)
        fcc = np.stack([nir, red, green], axis=-1)
        indices["FCC_NIR"] = normalize_to_rgb_uint8(fcc)
    elif arr.ndim == 3 and arr.shape[-1] == 3:
        # RGB approximation: R, G, B
        r = arr[:, :, 0].astype(np.float32)
        g = arr[:, :, 1].astype(np.float32)
        b = arr[:, :, 2].astype(np.float32)
        
        # Approximate Green-Red Vegetation Index (GRVI)
        grvi = (g - r) / (g + r + 1e-6)
        indices["NDVI_APPROX"] = np.clip(grvi, -1.0, 1.0)
        
        # Approximate Modified NDWI using Blue & Red
        m_ndwi = (b - (r + g)/2.0) / (b + (r + g)/2.0 + 1e-6)
        indices["NDWI_APPROX"] = np.clip(m_ndwi, -1.0, 1.0)
    elif arr.ndim == 2 or (arr.ndim == 3 and arr.shape[-1] == 1):
        # SAR Intensity
        sar = arr.squeeze().astype(np.float32)
        # Radar dB = 10 * log10(intensity + eps)
        sar_db = 10.0 * np.log10(np.maximum(sar, 1e-4))
        indices["SAR_DB"] = sar_db
        
    return indices

def apply_sar_speckle_filter(sar_arr: np.ndarray, filter_type: str = "none") -> np.ndarray:
    """
    Applies spatial SAR speckle filtering ('none', 'lee', 'frost', 'median') over 3x3 neighborhoods.
    """
    sar = sar_arr.astype(np.float32)
    mode = (filter_type or "none").lower().strip()
    if mode not in {"lee", "frost", "median"} or sar.ndim != 2 or min(sar.shape) < 3:
        return sar

    padded = np.pad(sar, 1, mode="reflect")
    windows = np.lib.stride_tricks.sliding_window_view(padded, (3, 3))

    if mode == "median":
        return np.median(windows, axis=(-2, -1)).astype(np.float32)

    local_mean = np.mean(windows, axis=(-2, -1))
    local_var = np.var(windows, axis=(-2, -1))

    if mode == "lee":
        noise_var = float(np.median(local_var))
        weight = np.maximum(0.0, 1.0 - (noise_var / (local_var + 1e-6)))
        return (local_mean + weight * (sar - local_mean)).astype(np.float32)

    # Frost exponential damping filter based on local coefficient of variation
    cv_sq = local_var / (local_mean ** 2 + 1e-6)
    dist_kernel = np.array([
        [1.414, 1.0, 1.414],
        [1.0,   0.0, 1.0],
        [1.414, 1.0, 1.414]
    ], dtype=np.float32)
    weights = np.exp(-cv_sq[:, :, None, None] * dist_kernel[None, None, :, :])
    weights_sum = np.sum(weights, axis=(-2, -1), keepdims=True) + 1e-6
    return np.sum(windows * (weights / weights_sum), axis=(-2, -1)).astype(np.float32)

def preprocess_sar_array(
    sar_arr: np.ndarray,
    speckle_filter: str = "none",
    sar_scale: str = "db"
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Preprocesses a single-band SAR raster with spatial speckle reduction and amplitude scaling ('db' or 'linear').
    Returns (scaled_array, normalized_01_array).
    """
    sar_mono = sar_arr.squeeze().astype(np.float32)
    if sar_mono.ndim == 3:
        sar_mono = sar_mono[:, :, 0]

    filtered = apply_sar_speckle_filter(sar_mono, speckle_filter)

    scale_mode = (sar_scale or "db").lower().strip()
    if scale_mode == "db":
        # Convert intensity/magnitude to logarithmic decibel scale
        scaled = 10.0 * np.log10(np.maximum(filtered, 1e-4))
    else:
        scaled = filtered

    p2, p98 = np.percentile(scaled, (2, 98))
    if p98 > p2:
        sar_norm = np.clip((scaled - p2) / (p98 - p2), 0.0, 1.0)
    else:
        s_min, s_max = float(np.min(scaled)), float(np.max(scaled))
        sar_norm = np.clip((scaled - s_min) / (s_max - s_min + 1e-6), 0.0, 1.0)

    return scaled.astype(np.float32), sar_norm.astype(np.float32)

def render_spectral_colormap(
    arr_2d: np.ndarray,
    colormap: str = "viridis",
    vmin: float = -1.0,
    vmax: float = 1.0
) -> np.ndarray:
    """Colorizes a 2D spectral index array into RGB uint8 using a named matplotlib colormap."""
    import matplotlib.cm as cm
    cmap_aliases = {
        "viridis": cm.viridis,
        "rdylgn": cm.RdYlGn,
        "plasma": cm.plasma,
        "cividis": cm.cividis,
        "spectral": cm.Spectral,
        "inferno": cm.inferno,
        "turbo": cm.turbo
    }
    cmap_fn = cmap_aliases.get((colormap or "viridis").lower().strip(), cm.viridis)
    span = max(float(vmax - vmin), 1e-6)
    norm = np.clip((arr_2d.astype(np.float32) - vmin) / span, 0.0, 1.0)
    rgba = cmap_fn(norm)
    return (rgba[:, :, :3] * 255).astype(np.uint8)


def array_to_base64_png(arr: np.ndarray) -> str:
    """Converts a numpy RGB or grayscale image to a Base64 data URL."""
    if arr.dtype != np.uint8:
        if arr.min() >= 0 and arr.max() <= 1.0:
            arr = (arr * 255).astype(np.uint8)
        else:
            arr = np.clip(arr, 0, 255).astype(np.uint8)
            
    if arr.ndim == 2:
        img = Image.fromarray(arr, mode="L")
    else:
        img = Image.fromarray(arr, mode="RGB")
        
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    b64_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64_str}"
