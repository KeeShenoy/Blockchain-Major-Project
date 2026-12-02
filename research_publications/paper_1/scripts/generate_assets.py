#!/usr/bin/env python3
"""Generate every table, figure, and data file of Paper 1 from the recorded benchmark run.

Read-only with respect to the project: it reads evaluation/results/<RUN>/ and writes only
inside research_publications/paper_1/. Standard library only.

    python3 research_publications/paper_1/scripts/generate_assets.py

Outputs:
    data/extracted.json      every number used in the manuscript, with its source
    tables/*.tex             LaTeX table bodies (booktabs), included by manuscript.tex
    figures/*.svg            vector figures; figures/*.html wrap them for PDF printing
"""
import csv
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PAPER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(PAPER))
RUN = "20261109T175338Z"
RESULTS = os.path.join(REPO, "evaluation", "results", RUN)

for sub in ("data", "tables", "figures"):
    os.makedirs(os.path.join(PAPER, sub), exist_ok=True)

summary = json.load(open(os.path.join(RESULTS, "summary.json")))
entries = summary["summary"]
meta = summary["metadata"]
comparisons = list(csv.DictReader(open(os.path.join(RESULTS, "comparisons.csv"))))
stages = json.load(open(os.path.join(RESULTS, "stages.json")))

MODES = [
    ("original", "original", "baseline", "Original baseline"),
    ("optimized", "current", "optimized", "Optimized (no ZK)"),
    ("zk", "current", "zk", "Optimized ZK"),
]
COLORS = {"original": "#2a78d6", "optimized": "#1baf7a", "zk": "#6250d6"}
MARKERS = {"original": "circle", "optimized": "square", "zk": "triangle"}

# metric key, experiment, build, label, unit
METRICS = [
    ("trace_build_warm_median_ns", "main", "dynamic", "Trace build", "ns"),
    ("prove_warm_median_ns", "main", "dynamic", "Proving only", "ns"),
    ("prove_end_to_end_ns", "main", "dynamic", "Trace build + proving", "ns"),
    ("verify_median_ns", "witness", "dynamic", "Verification (30 witnesses)", "ns"),
    ("proof_size_bytes", "witness", "dynamic", "Proof size (30 witnesses)", "B"),
    ("heap_peak_prove_bytes", "heap", "alloc-profile", "Peak proving heap", "B"),
    ("peak_rss_after_prove_bytes", "main", "dynamic", "Peak RSS after proving", "B"),
]


def entry(experiment, implementation, build, mode, depth):
    found = [e for e in entries if e["experiment"] == experiment and e["implementation"] == implementation
             and e["build"] == build and e["mode"] == mode and e["tree_depth"] == depth]
    assert len(found) <= 1, (experiment, implementation, build, mode, depth)
    return found[0] if found else None


def stat(e, metric):
    if e is None or e.get(metric) is None:
        return None
    v = e[metric]
    return v if isinstance(v, dict) else {"median": v, "n": 1}


def comparison(metric, experiment, control, treatment, depth=7):
    for r in comparisons:
        if (r["metric"] == metric and r["experiment"] == experiment and r["control"] == control
                and r["treatment"] == treatment and int(r["tree_depth"] or 7) == depth):
            control_median = float(r["control_median"])
            pct = lambda x: 100.0 * float(x) / control_median if x not in ("", None) else None
            return {
                "pairs": int(r["pairs"]),
                "control_median": control_median,
                "treatment_median": float(r["treatment_median"]),
                "median_difference_percent": float(r["median_difference_percent"]),
                "ci95_percent": [pct(r["ci95_low"]), pct(r["ci95_high"])],
                "sign_test_p": float(r["sign_test_p"]) if r["sign_test_p"] else None,
                "treatment_lower_in_pairs": int(r["treatment_lower_in_pairs"]),
            }
    return None


def key(implementation, build, mode):
    return f"{implementation}/{build}/{mode}"


# ------------------------------------------------------------------------------------------------
# 1. Depth-7 comparison
# ------------------------------------------------------------------------------------------------
depth7 = {}
for metric, experiment, build, label, unit in METRICS:
    row = {"label": label, "unit": unit, "experiment": experiment, "build": build, "modes": {}, "pairs": {}}
    for mkey, impl, mode, _ in MODES:
        row["modes"][mkey] = stat(entry(experiment, impl, build, mode, 7), metric)
    for name, (ci, cm), (ti, tm) in [
        ("optimized_vs_original", ("original", "baseline"), ("current", "optimized")),
        ("zk_vs_optimized", ("current", "optimized"), ("current", "zk")),
        ("zk_vs_original", ("original", "baseline"), ("current", "zk")),
    ]:
        row["pairs"][name] = comparison(metric, experiment, key(ci, build, cm), key(ti, build, tm))
    depth7[metric] = row

security = {}
for mkey, impl, mode, _ in MODES:
    e = entry("witness", impl, "dynamic", mode, 7)
    security[mkey] = {k: e.get(k) for k in ("conjectured_security_bits", "proven_security_ldr_bits",
                                            "proven_security_udr_bits", "fri_layers", "fri_folding_factor",
                                            "fri_remainder_max_degree")}

# ------------------------------------------------------------------------------------------------
# 2. Scaling
# ------------------------------------------------------------------------------------------------
DEPTHS = [3, 7, 15, 31, 63]
scaling = {}
for mkey, impl, mode, _ in MODES:
    scaling[mkey] = {}
    for d in DEPTHS:
        e = entry("scaling", impl, "dynamic", mode, d)
        if e is None:
            continue
        scaling[mkey][d] = {m: (stat(e, m) or {}).get("median") for m in (
            "prove_end_to_end_ns", "verify_median_ns", "proof_size_bytes", "peak_rss_after_prove_bytes")}
        scaling[mkey][d]["queries"] = None
        scaling[mkey][d]["security"] = [e.get("conjectured_security_bits"), e.get("proven_security_ldr_bits"),
                                        e.get("proven_security_udr_bits")]
        scaling[mkey][d]["runs"] = (stat(e, "prove_end_to_end_ns") or {}).get("n")

# ------------------------------------------------------------------------------------------------
# 3. Stage profile (mean per warm proof, 200 proofs)
# ------------------------------------------------------------------------------------------------
STAGE_GROUPS = {
    "optimized": [
        ("Constraint evaluation", ["evaluate_constraints"]),
        ("Trace LDE + commitment", ["commit_to_main_trace_segment"]),
        ("Composition LDE + commitment", ["commit_to_constraint_evaluations"]),
        ("DEEP + low-degree test", ["build_deep_composition_poly", "evaluate_deep_composition_poly", "compute_fri_layers"]),
        ("Queries, proof object, domain", ["determine_query_positions", "build_proof_object", "build_domain"]),
    ],
    "zk": [
        ("Constraint evaluation", ["zk_constraints"]),
        ("Trace LDE + commitment", ["zk_trace_lde", "zk_trace_commit"]),
        ("Composition LDE + commitment", ["zk_composition_lde", "zk_composition_commit"]),
        ("DEEP + low-degree test", []),
        ("Queries, proof object, domain", ["zk_open"]),
    ],
}
stage_profile = {}
for s in stages:
    if s["mode"] not in STAGE_GROUPS:
        continue
    spans = s["prove_stages_mean_ns"]
    groups = [(name, sum(spans[k] for k in ks)) for name, ks in STAGE_GROUPS[s["mode"]]]
    attributed = sum(v for _, v in groups)
    total = s["prove_warm"]["mean_ns"]
    groups.append(("Unattributed (masks, batching, interpolation, setup)", total - attributed))
    stage_profile[f"{s['mode']}@{s['tree_depth']}"] = {"total_mean_ns": total, "groups": groups,
                                                       "iterations": s["prove_warm"]["iterations"]}

# ------------------------------------------------------------------------------------------------
# 4. ZK parameters, recomputed from the formulas in prover-verifier/src/zk/mod.rs
# ------------------------------------------------------------------------------------------------
BLOWUP, FIELD_BITS, HASH_BITS, TARGET = 8, 128, 128, 83


def conjectured(s, domain, dim):
    q = math.floor(s * math.log2(domain / dim))
    return max(min(q, FIELD_BITS - int(math.log2(domain))) - 1, 0) if True else 0


def proven(n, domain, dim, s):
    field, rho, openings, max_degree = float(FIELD_BITS), dim / domain, 2.0, BLOWUP + 1.0
    m_max = math.ceil(1.0 / (2.0 * (math.sqrt((n + 2.0) / n) - 1.0)))

    def bits(m):
        alpha = (1.0 + 0.5 / m) * math.sqrt(rho)
        lst = m / (rho - 2.0 * m / domain)
        ali = field - math.log2(lst)
        deep = field - math.log2(lst * lst * (max_degree * (dim + openings - 1.0) + dim - 1.0))
        commit = field - math.log2((m + 0.5) ** 7 / (3.0 * rho ** 1.5) * domain * domain)
        query = -s * math.log2(alpha)
        return min(ali, deep, commit, query)

    ldr = max([bits(m) for m in range(3, m_max)] + [0.0])
    rho_plus = (dim + openings) / domain
    udr = min(-s * math.log2((1.0 + rho_plus) * 0.5), field - math.log2(max_degree * (dim + openings - 1.0) + dim - 1.0),
              field - math.log2(domain), field)
    return min(int(ldr), HASH_BITS), min(int(udr), HASH_BITS)


zk_parameters = []
for d in [7, 15, 31, 63]:
    n = 8 * (d + 1)
    D = n * BLOWUP
    s = next(s for s in range(1, 256) if min(conjectured(s, D, n + s + 2), HASH_BITS) >= TARGET)
    h, hm, hr, L = s + 3, 2 * s + 3, s + 2, n + s + 2
    qdeg = 5 * (n + h - 1) + 7 * n // 8 - (n - 1)
    ldr, udr = proven(n, D, L, s)
    zk_parameters.append({"depth": d, "n": n, "D": D, "s": s, "h": h, "h_m": hm, "h_rho": hr, "L": L,
                          "rate": L / D, "quotient_degree": qdeg, "chunks": math.ceil((qdeg + 1) / n),
                          "conjectured": min(conjectured(s, D, L), HASH_BITS), "ldr": ldr, "udr": udr})

# Analytical alternative (NOT implemented, NOT measured): no shifted mask column; every trace mask
# sized by the canonical-decomposition rule of Haböck & Al Kindi (ePrint 2024/1037, Sec. 4.1,
# eq. (10)): 2(e*n_F + n_D) <= h <= |H|, with e = 1 (no extension), n_F = 1 out-of-domain point and
# n_D = s FRI queries, i.e. h = 2(s + 1). The chunk masks keep eq. (9), n_F + n_D <= h_p.
# For each blowup (8, then 16, ...) the least s reaching the target is found; the configuration is
# feasible only if h <= |H| (eq. (10)) and the quotient fits the evaluation domain, as in this
# implementation, which evaluates constraints on D itself. Every rejected blowup is recorded.
def alternative(depth):
    n = 8 * (depth + 1)
    blowup = BLOWUP
    rejected = []
    while True:
        D = n * blowup
        found = None
        for s in range(1, 256):
            h = 2 * (s + 1)
            L = n + h - 1
            if L >= D:
                break
            if min(conjectured(s, D, L), HASH_BITS) >= TARGET:
                found = (s, h, L)
                break
        if found:
            s, h, L = found
            qdeg = 5 * (n + h - 1) + 7 * n // 8 - (n - 1)
            if h <= n and qdeg < D:
                ldr, udr = proven(n, D, L, s)
                return {"depth": depth, "n": n, "D": D, "blowup": blowup, "s": s, "h": h, "L": L, "rate": L / D,
                        "quotient_degree": qdeg, "chunks": math.ceil((qdeg + 1) / n),
                        "conjectured": min(conjectured(s, D, L), HASH_BITS), "ldr": ldr, "udr": udr,
                        "rejected": rejected}
            rejected.append({"D": D, "s": s, "h": h, "L": L, "quotient_degree": qdeg,
                             "reason": ("h > |H|" if h > n else "") + (" and " if h > n and qdeg >= D else "")
                             + ("deg Q >= |D|" if qdeg >= D else "")})
        else:
            rejected.append({"D": D, "reason": "target not reachable"})
        blowup *= 2


# Analytical security sensitivity (NOT implemented): the shifted-mask parameterization of
# ZkParameters::for_depth, recomputed for higher conjectured targets. Feasible only if h < n (as the
# code requires) and the quotient fits the domain |D| = 8n.
def shifted_for_target(depth, target, blowup=BLOWUP):
    n = 8 * (depth + 1)
    D = n * blowup
    for s in range(1, 512):
        L = n + s + 2
        if L >= D:
            return None
        if min(conjectured(s, D, L), HASH_BITS) >= target:
            h = s + 3
            qdeg = 5 * (n + h - 1) + 7 * n // 8 - (n - 1)
            ldr, udr = proven(n, D, L, s)
            return {"depth": depth, "target": target, "blowup": blowup, "D": D, "s": s, "h": h, "L": L,
                    "quotient_degree": qdeg, "feasible": h < n and qdeg < D,
                    "chunks": math.ceil((qdeg + 1) / n), "conjectured": min(conjectured(s, D, L), HASH_BITS),
                    "ldr": ldr, "udr": udr}
    return None


sensitivity = []
for d in [7, 15, 31, 63]:
    for target in [83, 100, 128]:
        for blowup in [8, 16]:
            r = shifted_for_target(d, target, blowup)
            if r:
                sensitivity.append(r)


alternatives = [alternative(d) for d in [7, 15, 31, 63]]
# Analytical cost proxies, same for both parameterizations:
#   committed evaluations = |D| x (committed columns): trace tree + composition tree
#   opened field elements = s x (row widths) + L (the batched polynomial)
for p, kind in [(p, "shifted") for p in zk_parameters] + [(a, "doubled") for a in alternatives]:
    trace_cols = 8 if kind == "shifted" else 7
    comp_cols = p["chunks"] + 1
    p["committed_evaluations"] = p["D"] * (trace_cols + comp_cols)
    p["opened_elements"] = p["s"] * (trace_cols + comp_cols) + p["L"]

# Non-ZK reference: 28 queries, rate 1/8 (Winterfell's conjectured formula with blowup 8).
nonzk_conjectured = min(math.floor(28 * math.log2(8)), FIELD_BITS - int(math.log2(512))) - 1

extracted = {
    "source_run": f"evaluation/results/{RUN}",
    "metadata": meta,
    "depth7": depth7,
    "security_depth7": security,
    "scaling": scaling,
    "stage_profile": stage_profile,
    "zk_parameters_recomputed": zk_parameters,
    "doubled_mask_alternative_analytical": alternatives,
    "security_sensitivity_analytical": sensitivity,
    "nonzk_conjectured_bits_depth7": nonzk_conjectured,
}
json.dump(extracted, open(os.path.join(PAPER, "data", "extracted.json"), "w"), indent=1)

# ------------------------------------------------------------------------------------------------
# Formatting helpers
# ------------------------------------------------------------------------------------------------


def fmt_value(v, unit):
    if v is None:
        return "n/a"
    if unit == "ns":
        return f"{v / 1000:,.1f}".replace(",", "{,}")
    return f"{int(round(v)):,}".replace(",", "{,}")


def fmt_pair(p, deterministic=False):
    if p is None:
        return "n/a"
    s = f"{p['median_difference_percent']:+.1f}\\%"
    lo, hi = p["ci95_percent"]
    if deterministic or lo is None or (abs(lo - hi) < 1e-9):
        return s
    tail = "" if (lo > 0 or hi < 0) else "$^{\\dagger}$"
    return f"{s} [{lo:+.1f}, {hi:+.1f}]{tail}"


# ------------------------------------------------------------------------------------------------
# Tables
# ------------------------------------------------------------------------------------------------
with open(os.path.join(PAPER, "tables", "depth7_comparison.tex"), "w") as f:
    f.write(f"% Generated by scripts/generate_assets.py from evaluation/results/{RUN}. Do not edit.\n")
    f.write("\\begin{tabular}{@{}lrrr@{}}\n\\toprule\n")
    f.write("Metric (unit) & Original & Optimized & ZK \\\\\n\\midrule\n")
    for metric, _, _, label, unit in METRICS:
        row = depth7[metric]
        u = "\\textmu s" if unit == "ns" else "B"
        vals = " & ".join(fmt_value((row["modes"][m] or {}).get("median"), unit) for m, *_ in MODES)
        f.write(f"{label} ({u}) & {vals} \\\\\n")
    sec = " & ".join("%d/%d/%d" % (security[m]["conjectured_security_bits"], security[m]["proven_security_ldr_bits"],
                                    security[m]["proven_security_udr_bits"]) for m, *_ in MODES)
    f.write(f"Security, conj./LDR/UDR (bits) & {sec} \\\\\n\\bottomrule\n\\end{{tabular}}\n")

with open(os.path.join(PAPER, "tables", "depth7_differences.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py. Median paired difference, 95% bootstrap CI.\n")
    f.write("\\begin{tabular}{@{}lrrr@{}}\n\\toprule\n")
    f.write("Metric & Optimized vs.\\ original & ZK vs.\\ optimized & ZK vs.\\ original \\\\\n\\midrule\n")
    for metric, experiment, _, label, unit in METRICS:
        row = depth7[metric]
        det = experiment == "heap"
        cells = " & ".join(fmt_pair(row["pairs"][k], det) for k in
                           ("optimized_vs_original", "zk_vs_optimized", "zk_vs_original"))
        f.write(f"{label} & {cells} \\\\\n")
    f.write("\\bottomrule\n\\end{tabular}\n")

with open(os.path.join(PAPER, "tables", "zk_parameters.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py: recomputed from the formulas in zk/mod.rs.\n")
    f.write("\\begin{tabular}{@{}rrrrrrrrrrr@{}}\n\\toprule\n")
    f.write("$d$ & $n$ & $|D|$ & $s$ & $h$ & $h_m$ & $h_\\rho$ & $L$ & rate & $k$ & conj./LDR/UDR \\\\\n\\midrule\n")
    for p in zk_parameters:
        f.write(f"{p['depth']} & {p['n']} & {p['D']:,} & {p['s']} & {p['h']} & {p['h_m']} & {p['h_rho']} & {p['L']} & "
                f"{p['rate']:.3f} & {p['chunks']} & {p['conjectured']}/{p['ldr']}/{p['udr']} \\\\\n".replace(",", "{,}"))
    f.write("\\bottomrule\n\\end{tabular}\n")

with open(os.path.join(PAPER, "tables", "mask_alternatives.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py. Analytical: the doubled-mask variant is not implemented.\n")
    f.write("\\begin{tabular}{@{}rlrrrrrrr@{}}\n\\toprule\n")
    f.write("$d$ & Masking & $|D|$ & $s$ & $h$ & $L$ & $\\deg Q$ & Committed evals & Opened elems \\\\\n\\midrule\n")
    for p, a in zip(zk_parameters, alternatives):
        for q, label in [(p, "shifted column (ours)"), (a, "doubled masks")]:
            first = label.startswith("shifted")
            f.write((f"{p['depth'] if first else ''} & {label} & {q['D']:,} & {q['s']} & {q['h']} & {q['L']} & "
                     f"{q['quotient_degree']:,} & {q['committed_evaluations']:,} & {q['opened_elements']:,} \\\\\n").replace(",", "{,}"))
        if p["depth"] != 63:
            f.write("\\addlinespace\n")
    f.write("\\bottomrule\n\\end{tabular}\n")

with open(os.path.join(PAPER, "tables", "security_sensitivity.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py. Analytical: not implemented, not measured.\n")
    f.write("\\begin{tabular}{@{}rrrrrrrrl@{}}\n\\toprule\n")
    f.write("$d$ & Target & Blowup & $s$ & $h$ & $L$ & $\\deg Q$ & conj./LDR/UDR & Fits $|D|$, $h<n$ \\\\\n\\midrule\n")
    last = None
    for r in sensitivity:
        if last is not None and r["depth"] != last:
            f.write("\\addlinespace\n")
        f.write(f"{r['depth'] if r['depth'] != last else ''} & {r['target']} & {r['blowup']} & {r['s']} & {r['h']} & "
                f"{r['L']} & {r['quotient_degree']:,} & {r['conjectured']}/{r['ldr']}/{r['udr']} & "
                f"{'yes' if r['feasible'] else 'no'} \\\\\n".replace(",", "{,}"))
        last = r["depth"]
    f.write("\\bottomrule\n\\end{tabular}\n")

with open(os.path.join(PAPER, "tables", "scaling.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py. Medians of 5 processes, one witness per depth.\n")
    f.write("\\begin{tabular}{@{}rlrrrr@{}}\n\\toprule\n")
    f.write("$d$ & Mode & Trace+prove (ms) & Verify (\\textmu s) & Proof (B) & RSS (KiB) \\\\\n\\midrule\n")
    for d in DEPTHS:
        first = True
        for mkey, _, _, label in MODES:
            r = scaling[mkey].get(d)
            if r is None:
                cells = "\\multicolumn{4}{c}{not supported (masks exceed the trace)}"
            else:
                cells = (f"{r['prove_end_to_end_ns'] / 1e6:.3f} & {r['verify_median_ns'] / 1e3:.1f} & "
                         f"{r['proof_size_bytes']:,} & {r['peak_rss_after_prove_bytes'] / 1024:,.0f}").replace(",", "{,}")
            f.write(f"{d if first else ''} & {label.split(' (')[0]} & {cells} \\\\\n")
            first = False
        if d != DEPTHS[-1]:
            f.write("\\addlinespace\n")
    f.write("\\bottomrule\n\\end{tabular}\n")

with open(os.path.join(PAPER, "tables", "stages.tex"), "w") as f:
    f.write("% Generated by scripts/generate_assets.py. Mean per warm proof over 200 proofs (stage-profile build).\n")
    f.write("\\begin{tabular}{@{}lrrrr@{}}\n\\toprule\n")
    f.write("Stage (\\textmu s) & Opt., $d{=}7$ & ZK, $d{=}7$ & Opt., $d{=}31$ & ZK, $d{=}31$ \\\\\n\\midrule\n")
    names = [g for g, _ in stage_profile["optimized@7"]["groups"]]
    cols = ["optimized@7", "zk@7", "optimized@31", "zk@31"]
    for i, name in enumerate(names):
        vals = []
        for c in cols:
            v = stage_profile[c]["groups"][i][1]
            vals.append("---" if v == 0 else f"{v / 1000:,.1f}".replace(",", "{,}"))
        f.write(f"{name} & {' & '.join(vals)} \\\\\n")
    tot = " & ".join(f"{stage_profile[c]['total_mean_ns'] / 1000:,.1f}".replace(",", "{,}") for c in cols)
    f.write(f"\\midrule\nTotal \\texttt{{prove}} (mean) & {tot} \\\\\n\\bottomrule\n\\end{{tabular}}\n")

# ------------------------------------------------------------------------------------------------
# SVG figures
# ------------------------------------------------------------------------------------------------
FONT = "font-family=\"Times New Roman, Times, serif\""
INK, MUTED, GRID = "#1f1f1f", "#5a5a5a", "#e2e2de"


def svg_open(w, h):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">',
            f'<rect width="{w}" height="{h}" fill="#ffffff"/>']


def text(x, y, s, size=11, anchor="start", color=INK, weight="normal", italic=False):
    style = ' font-style="italic"' if italic else ""
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (f'<text x="{x:.1f}" y="{y:.1f}" {FONT} font-size="{size}" text-anchor="{anchor}" fill="{color}" '
            f'font-weight="{weight}"{style}>{s}</text>')


def marker(kind, x, y, color, r=4.2):
    if kind == "circle":
        return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{color}" stroke="#fff" stroke-width="1.5"/>'
    if kind == "square":
        return (f'<rect x="{x - r:.1f}" y="{y - r:.1f}" width="{2 * r}" height="{2 * r}" fill="{color}" '
                f'stroke="#fff" stroke-width="1.5"/>')
    pts = f"{x:.1f},{y - r * 1.2:.1f} {x - r * 1.1:.1f},{y + r * 0.9:.1f} {x + r * 1.1:.1f},{y + r * 0.9:.1f}"
    return f'<polygon points="{pts}" fill="{color}" stroke="#fff" stroke-width="1.5"/>'


def legend(x, y, items, gap=150):
    out = []
    for i, (k, label) in enumerate(items):
        xx = x + i * gap
        out.append(marker(MARKERS[k], xx, y - 4, COLORS[k]))
        out.append(text(xx + 9, y, label, 11))
    return out


def save(name, parts, w_in, h_in):
    svg = "\n".join(parts + ["</svg>"])
    open(os.path.join(PAPER, "figures", name + ".svg"), "w").write(svg)
    html = ("<!doctype html><html><head><meta charset='utf-8'><style>"
            f"@page{{size:{w_in}in {h_in}in;margin:0}}html,body{{margin:0;padding:0;overflow:hidden}}"
            f"svg{{display:block;width:{w_in}in;height:{h_in - 0.01}in}}</style></head><body>{svg}</body></html>")
    open(os.path.join(PAPER, "figures", name + ".html"), "w").write(html)


# Figure: relative cost at depth 7, normalized to the original baseline --------------------------
fig_metrics = ["prove_end_to_end_ns", "prove_warm_median_ns", "verify_median_ns", "proof_size_bytes",
               "heap_peak_prove_bytes", "peak_rss_after_prove_bytes"]
short = {"prove_end_to_end_ns": "Trace + prove", "prove_warm_median_ns": "Prove only",
         "verify_median_ns": "Verification", "proof_size_bytes": "Proof size",
         "heap_peak_prove_bytes": "Peak heap", "peak_rss_after_prove_bytes": "Peak RSS"}
W, H = 700, 300
left, right, top, bottom = 54, 12, 34, 44
pw, ph = W - left - right, H - top - bottom
ymax = 1.6
parts = svg_open(W, H)
for t in [0, 0.4, 0.8, 1.2, 1.6]:
    y = top + ph - t / ymax * ph
    parts.append(f'<line x1="{left}" x2="{W - right}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/>')
    parts.append(text(left - 6, y + 4, f"{t:.1f}", 10, "end", MUTED))
y1 = top + ph - 1.0 / ymax * ph
parts.append(f'<line x1="{left}" x2="{W - right}" y1="{y1:.1f}" y2="{y1:.1f}" stroke="{MUTED}" stroke-width="1" stroke-dasharray="4 3"/>')
parts.append(text(14, top + ph / 2, "", 10))
parts.append(f'<text transform="translate(14,{top + ph / 2:.0f}) rotate(-90)" {FONT} font-size="11" text-anchor="middle" fill="{MUTED}">Relative to original baseline</text>')
group_w = pw / len(fig_metrics)
bar_w = 22
for gi, metric in enumerate(fig_metrics):
    base = depth7[metric]["modes"]["original"]["median"]
    cx = left + group_w * gi + group_w / 2
    for bi, (mkey, *_r) in enumerate(MODES):
        v = depth7[metric]["modes"][mkey]["median"] / base
        x = cx + (bi - 1) * (bar_w + 2) - bar_w / 2
        hgt = v / ymax * ph
        y = top + ph - hgt
        parts.append(f'<path d="M{x:.1f},{top + ph:.1f} V{y + 3:.1f} Q{x:.1f},{y:.1f} {x + 3:.1f},{y:.1f} '
                     f'H{x + bar_w - 3:.1f} Q{x + bar_w:.1f},{y:.1f} {x + bar_w:.1f},{y + 3:.1f} V{top + ph:.1f} Z" fill="{COLORS[mkey]}"/>')
        parts.append(text(x + bar_w / 2, y - 4, f"{v:.2f}", 9.5, "middle", INK))
    parts.append(text(cx, top + ph + 18, short[metric], 11, "middle"))
parts.append(f'<line x1="{left}" x2="{W - right}" y1="{top + ph}" y2="{top + ph}" stroke="{MUTED}" stroke-width="1"/>')
parts += legend(left + 4, 18, [(m, l) for m, _, _, l in MODES])
save("fig_depth7_relative", parts, 7.16, 7.16 * H / W)


# Figure: scaling, two panels -------------------------------------------------------------------
def line_panel(parts, x0, y0, w, h, metric, scale, unit_label, title, ymax, ticks):
    parts.append(text(x0, y0 - 8, title, 11.5, "start", INK, "bold"))
    for t in ticks:
        y = y0 + h - t / ymax * h
        parts.append(f'<line x1="{x0}" x2="{x0 + w}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/>')
        parts.append(text(x0 - 5, y + 4, f"{t:g}", 10, "end", MUTED))
    parts.append(f'<text transform="translate({x0 - 34},{y0 + h / 2:.0f}) rotate(-90)" {FONT} font-size="10.5" text-anchor="middle" fill="{MUTED}">{unit_label}</text>')
    xs = {d: x0 + (i + 0.5) * w / len(DEPTHS) for i, d in enumerate(DEPTHS)}
    for d in DEPTHS:
        parts.append(text(xs[d], y0 + h + 15, str(d), 10, "middle", MUTED))
    parts.append(text(x0 + w / 2, y0 + h + 30, "Tree depth d", 10.5, "middle", MUTED))
    parts.append(f'<line x1="{x0}" x2="{x0 + w}" y1="{y0 + h}" y2="{y0 + h}" stroke="{MUTED}" stroke-width="1"/>')
    for mkey, *_ in MODES:
        pts = [(xs[d], y0 + h - scaling[mkey][d][metric] / scale / ymax * h) for d in DEPTHS if d in scaling[mkey]]
        parts.append('<polyline fill="none" stroke="%s" stroke-width="2" points="%s"/>' %
                     (COLORS[mkey], " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)))
        for x, y in pts:
            parts.append(marker(MARKERS[mkey], x, y, COLORS[mkey], 3.8))
    # direct label of the last point of each series
    last = {m: scaling[m][63][metric] / scale for m, *_ in MODES}
    order = sorted(last, key=lambda m: -last[m])
    prev_y = None
    for m in order:
        y = y0 + h - last[m] / ymax * h
        if prev_y is not None and y - prev_y < 12:
            y = prev_y + 12
        parts.append(text(xs[63] + 8, y + 4, f"{last[m]:.1f}", 9.5, "start", INK))
        prev_y = y


W, H = 700, 270
parts = svg_open(W, H)
parts += legend(70, 16, [(m, l) for m, _, _, l in MODES])
line_panel(parts, 60, 54, 255, 160, "prove_end_to_end_ns", 1e6, "ms", "(a) Trace build + proving", 25, [0, 5, 10, 15, 20, 25])
line_panel(parts, 420, 54, 255, 160, "proof_size_bytes", 1024, "KiB", "(b) Proof size", 30, [0, 10, 20, 30])
save("fig_scaling", parts, 7.16, 7.16 * H / W)

# Figure: ZK overhead relative to optimized, by depth -------------------------------------------
W, H = 350, 240
parts = svg_open(W, H)
x0, y0, w, h = 50, 40, 250, 150
over = {}
for metric, label in [("prove_end_to_end_ns", "Trace + prove"), ("verify_median_ns", "Verification"),
                      ("proof_size_bytes", "Proof size")]:
    over[label] = {d: 100 * (scaling["zk"][d][metric] / scaling["optimized"][d][metric] - 1) for d in [7, 15, 31, 63]}
ymax = 60
for t in [0, 20, 40, 60]:
    y = y0 + h - t / ymax * h
    parts.append(f'<line x1="{x0}" x2="{x0 + w}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/>')
    parts.append(text(x0 - 5, y + 4, f"+{t}%" if t else "0%", 10, "end", MUTED))
xs = {d: x0 + (i + 0.5) * w / 4 for i, d in enumerate([7, 15, 31, 63])}
for d in xs:
    parts.append(text(xs[d], y0 + h + 15, str(d), 10, "middle", MUTED))
parts.append(text(x0 + w / 2, y0 + h + 30, "Tree depth d", 10.5, "middle", MUTED))
series_style = [("Trace + prove", "#6250d6", "circle"), ("Verification", "#2a78d6", "square"), ("Proof size", "#1baf7a", "triangle")]
for i, (label, color, mk) in enumerate(series_style):
    pts = [(xs[d], y0 + h - max(over[label][d], 0) / ymax * h) for d in xs]
    parts.append('<polyline fill="none" stroke="%s" stroke-width="2" points="%s"/>' % (color, " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)))
    for x, y in pts:
        parts.append(marker(mk, x, y, color, 3.6))
    lx = 14 + i * 110
    parts.append(marker(mk, lx, 14, color, 3.6))
    parts.append(text(lx + 8, 18, label, 10.5))
parts.append(f'<line x1="{x0}" x2="{x0 + w}" y1="{y0 + h}" y2="{y0 + h}" stroke="{MUTED}" stroke-width="1"/>')
save("fig_zk_overhead", parts, 3.5, 3.5 * H / W)
extracted["zk_overhead_percent_by_depth"] = over
json.dump(extracted, open(os.path.join(PAPER, "data", "extracted.json"), "w"), indent=1)

# Figure: architecture ---------------------------------------------------------------------------
W, H = 700, 266
parts = svg_open(W, H)
parts.append('<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             f'<path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker></defs>')


def box(x, y, w, h, title, lines, fill="#f4f4f1"):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{fill}" stroke="{MUTED}" stroke-width="1"/>',
           text(x + w / 2, y + 18, title, 12, "middle", INK, "bold")]
    for i, ln in enumerate(lines):
        out.append(text(x + w / 2, y + 36 + i * 15, ln, 10.5, "middle", MUTED))
    return out


def arrow(x1, y1, x2, y2, label, lx=None, ly=None, dashed=False, anchor="middle"):
    dash = ' stroke-dasharray="5 3"' if dashed else ""
    out = [f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="1.3" marker-end="url(#arr)"{dash}/>']
    out.append(text(lx if lx is not None else (x1 + x2) / 2, ly if ly is not None else (y1 + y2) / 2 - 5, label, 10.5, anchor, INK, italic=True))
    return out


parts += box(10, 30, 180, 80, "Issuer", ["credentials, Rescue Merkle tree", "root rt public, paths private"])
parts += box(260, 30, 180, 80, "CredentialRegistry", ["Ethereum contract: stores", "bytes32 root; no proof logic"], "#eef3fb")
parts += box(510, 30, 180, 80, "Verifier", ["reads rt; fixes d, parameters;", "issues session id; verifies"])
parts += box(260, 160, 180, 80, "Holder / Prover", ["witness → AIR trace → masked", "commitments → proof π"], "#f1effb")
parts += arrow(192, 62, 257, 62, "publishRoot(rt)", 225, 20)
parts += arrow(507, 62, 443, 62, "getRoot()", 475, 20)
parts += arrow(100, 112, 257, 192, "credential + path", 14, 150, False, "start")
parts.append(text(14, 164, "(private, off-chain)", 10.5, "start", INK, italic=True))
parts += arrow(560, 112, 443, 184, "session id", 532, 160, True, "end")
parts += arrow(443, 222, 640, 112, "proof π", 600, 196, False, "start")
parts.append(text(350, 258, "On-chain: root storage only. Proving and verification run off-chain.", 10, "middle", MUTED, italic=True))
save("fig_architecture", parts, 7.16, 7.16 * H / W)

# Figure: protocol message flow ------------------------------------------------------------------
W, H = 720, 470
parts = svg_open(W, H)
parts.append('<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             f'<path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker></defs>')
PX, VX = 330, 700
parts.append(text(8, 20, "Prover computation", 12, "start", INK, "bold"))
parts.append(text(PX, 20, "P", 12.5, "middle", INK, "bold"))
parts.append(text(VX, 20, "V", 12.5, "middle", INK, "bold"))
parts.append(f'<line x1="{PX}" y1="28" x2="{PX}" y2="398" stroke="{GRID}" stroke-width="2"/>')
parts.append(f'<line x1="{VX}" y1="28" x2="{VX}" y2="398" stroke="{GRID}" stroke-width="2"/>')
rows = [
    ("P", ["T̃ᵢ = Tᵢ + Z_H·rᵢ, deg rᵢ < h (i = 0..6)", "m uniform, deg m < h_m"], "C_T: root over rows of (T̃₀..T̃₆, m) on D"),
    ("V", [], "constraint coefficients α"),
    ("P", ["Q′ = Q + m(gX); cut Q′ into k chunks Q′ⱼ", "Q̃ⱼ = Q′ⱼ + Xⁿρⱼ − ρⱼ₋₁ (telescoping)", "R uniform with L coefficients"], "C_Q: root over rows of (Q̃₀..Q̃ₖ₋₁, R)"),
    ("V", [], "out-of-domain point z"),
    ("P", ["evaluate all columns at z and gz"], "T̃ᵢ(z), T̃ᵢ(gz), m(z), m(gz), Q̃ⱼ(z)"),
    ("V", [], "batching weights aᵢ, cⱼ"),
    ("P", ["B = Σᵢ aᵢ[(T̃ᵢ − T̃ᵢ(z))/(X − z)", "      + (T̃ᵢ − T̃ᵢ(gz))/(X − gz)]", "      + Σⱼ cⱼ(Q̃ⱼ − Q̃ⱼ(z))/(X − z)"], "f = R + B (all L coefficients)"),
    ("V", [], "query positions X = {x₁..x_s} ⊂ D"),
    ("P", ["open both trees at X"], "rows + batch Merkle multiproofs"),
]
y = 50
for who, note, msg in rows:
    step = 34 if who == "V" else max(34, 15 * len(note) + 8)
    for i, ln in enumerate(note):
        parts.append(text(8, y + 4 + i * 15, ln, 10.5, "start", MUTED))
    if who == "P":
        parts += arrow(PX + 4, y + 8, VX - 4, y + 8, msg, (PX + VX) / 2, y + 2)
    else:
        parts += arrow(VX - 4, y + 8, PX + 4, y + 8, msg, (PX + VX) / 2, y + 2)
    y += step
y = max(y, 402)
parts.append(text(8, y + 14, "V accepts iff: Merkle openings verify;  N(z)/Z(z) + m(gz) = Σⱼ z^(jn) Q̃ⱼ(z);  and f(x) = R(x) + B(x) for all x ∈ X.", 10.5, "start", INK))
parts.append(text(8, y + 32, "The fixed length |f| = L enforces the degree bound. Every V message is derived from a Blake3 transcript (Fiat–Shamir).", 10, "start", MUTED, italic=True))
save("fig_protocol", parts, 7.16, 7.16 * H / W)

for p, a in zip(zk_parameters, alternatives):
    print("depth", p["depth"], "shifted:", {k: p[k] for k in ("D", "s", "h", "L", "quotient_degree", "chunks", "conjectured", "ldr", "udr", "committed_evaluations", "opened_elements")})
    print("        doubled:", {k: a[k] for k in ("D", "s", "h", "L", "quotient_degree", "chunks", "conjectured", "ldr", "udr", "committed_evaluations", "opened_elements")})
    print("        doubled rejected:", a["rejected"])
for r in sensitivity:
    print("sens", {k: r[k] for k in ("depth", "target", "blowup", "s", "h", "L", "quotient_degree", "feasible", "conjectured", "ldr", "udr")})
print("overhead", json.dumps(over))
for metric, row in depth7.items():
    print(metric, {m: (row["modes"][m] or {}).get("median") for m in row["modes"]},
          {k: (v["median_difference_percent"], v["ci95_percent"], v["pairs"], v["sign_test_p"]) if v else None
           for k, v in row["pairs"].items()})
for k, v in stage_profile.items():
    print(k, round(v["total_mean_ns"]), [(g, round(x)) for g, x in v["groups"]])
