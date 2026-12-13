"""
Tests for Bi-temporal Change Engine & Cross-modal Optical-SAR Fusion
"""
import pytest
from backend.models.rs_change_engine import RSChangeEngine
from backend.models.rs_optical_sar_fusion import RSOpticalSARFusionEngine
from backend.utils.geotiff_io import read_image_and_metadata
from backend.config import SAMPLE_DATA_DIR

def test_bitemporal_change_engine():
    t1_path = SAMPLE_DATA_DIR / "bitemporal_pairs" / "urban_change_2021_t1.tif"
    t2_path = SAMPLE_DATA_DIR / "bitemporal_pairs" / "urban_change_2024_t2.tif"
    
    t1_arr, _ = read_image_and_metadata(t1_path)
    t2_arr, _ = read_image_and_metadata(t2_path)
    
    engine = RSChangeEngine()
    res = engine.analyze_change(t1_arr, t2_arr, query="What changed between these two dates?")
    
    assert res["change_percentage"] > 2.0
    assert "heatmap_b64" in res
    assert "change_mask_overlay_b64" in res
    assert "semantic_change_analysis" in res

def test_optical_sar_fusion_engine():
    opt_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "cartosat2s_optical_coreg.tif"
    sar_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "risat1a_sar_coreg.tif"
    
    opt_arr, _ = read_image_and_metadata(opt_path)
    sar_arr, _ = read_image_and_metadata(sar_path)
    
    engine = RSOpticalSARFusionEngine()
    res = engine.fuse_and_analyze(opt_arr, sar_arr, query="Extract complementary built-up and water features.")
    
    assert res["task"] == "CROSSMODAL_FUSION"
    assert "fused_composite_b64" in res
    assert "thematic_map_b64" in res
    assert res["metrics"]["built_up_percentage"] > 0
    assert res["metrics"]["water_percentage"] > 0

def test_optical_sar_speckle_and_scale():
    opt_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "cartosat2s_optical_coreg.tif"
    sar_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "risat1a_sar_coreg.tif"

    opt_arr, _ = read_image_and_metadata(opt_path)
    sar_arr, _ = read_image_and_metadata(sar_path)

    engine = RSOpticalSARFusionEngine()
    res_lee_db = engine.fuse_and_analyze(
        opt_arr, sar_arr,
        optical_weight=0.45, sar_weight=0.55,
        sar_bright_thresh_p=70.0, speckle_filter="lee", sar_scale="db"
    )
    res_frost_lin = engine.fuse_and_analyze(
        opt_arr, sar_arr,
        optical_weight=0.75, sar_weight=0.25,
        sar_bright_thresh_p=85.0, speckle_filter="frost", sar_scale="linear"
    )
    res_med = engine.fuse_and_analyze(
        opt_arr, sar_arr,
        speckle_filter="median", sar_scale="db"
    )

    assert "LEE speckle filter" in res_lee_db["answer"]
    assert "Logarithmic (dB)" in res_lee_db["answer"]
    assert "FROST speckle filter" in res_frost_lin["answer"]
    assert "Linear Intensity" in res_frost_lin["answer"]
    assert "MEDIAN speckle filter" in res_med["answer"]
    # Threshold shift from 70th to 85th percentile should reduce built-up percentage
    assert res_lee_db["metrics"]["built_up_percentage"] >= res_frost_lin["metrics"]["built_up_percentage"]

def test_bitemporal_change_methods_and_denoising():
    import numpy as np
    t1_path = SAMPLE_DATA_DIR / "bitemporal_pairs" / "urban_change_2021_t1.tif"
    t2_path = SAMPLE_DATA_DIR / "bitemporal_pairs" / "urban_change_2024_t2.tif"
    t1_arr, _ = read_image_and_metadata(t1_path)
    t2_arr, _ = read_image_and_metadata(t2_path)

    engine = RSChangeEngine()
    for method in ["cva_euclidean", "cosine_angle", "log_ratio"]:
        out = engine.analyze_change(
            t1_arr, t2_arr,
            change_method=method,
            change_noise_kernel=3,
            change_overlay_alpha=0.6
        )
        assert out["change_method"] == method
        assert out["noise_kernel"] == 3
        assert "heatmap_b64" in out

    # Synthetic single-pixel impulse noise should be suppressed by 5x5 majority filter vs 1x1 raw
    a = np.full((32, 32, 3), 80, dtype=np.uint8)
    b = a.copy()
    b[16, 16] = [250, 250, 250]  # single noisy pixel
    res_raw = engine.analyze_change(a, b, change_percentile=95.0, change_noise_kernel=1)
    res_denoise = engine.analyze_change(a, b, change_percentile=95.0, change_noise_kernel=5)
    assert res_raw["changed_pixels"] >= res_denoise["changed_pixels"]
    assert res_denoise["changed_pixels"] == 0

def test_optical_sar_fusion_modes_and_water_gate():
    opt_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "cartosat2s_optical_coreg.tif"
    sar_path = SAMPLE_DATA_DIR / "optical_sar_pairs" / "risat1a_sar_coreg.tif"
    opt_arr, _ = read_image_and_metadata(opt_path)
    sar_arr, _ = read_image_and_metadata(sar_path)

    engine = RSOpticalSARFusionEngine()
    res_hsv = engine.fuse_and_analyze(opt_arr, sar_arr, fusion_mode="hsv_intensity", water_sar_percentile=10.0)
    res_brovey = engine.fuse_and_analyze(opt_arr, sar_arr, fusion_mode="brovey_pansharpen", water_sar_percentile=35.0)

    assert res_hsv["fusion_mode"] == "hsv_intensity"
    assert res_brovey["fusion_mode"] == "brovey_pansharpen"
    assert res_brovey["metrics"]["water_percentage"] >= res_hsv["metrics"]["water_percentage"]
