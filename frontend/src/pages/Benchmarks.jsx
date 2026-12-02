import { useEffect, useState } from "react";
import { BarChart3, Info, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, formatBytes, formatDuration } from "../api.js";
import { Card, Field, Fields, Message } from "../components/ui.jsx";

// Fixed order and color per mode, so every chart reads the same way.
const MODE_COLORS = { original: "#2a78d6", optimized: "#1baf7a", zk: "#6250d6" };

function formatValue(value, unit) {
  if (value === null || value === undefined) return "Not available";
  return unit === "ns" ? formatDuration(value) : formatBytes(value);
}

function chartScale(unit, values) {
  const max = Math.max(...values.filter((v) => v !== null));
  if (unit === "ns") return max >= 1e6 ? { divisor: 1e6, label: "ms" } : { divisor: 1e3, label: "µs" };
  return max >= 1048576 ? { divisor: 1048576, label: "MiB" } : { divisor: 1024, label: "KiB" };
}

function MetricChart({ metric, modes }) {
  const values = modes.map((m) => (m.metrics[metric.key] ? m.metrics[metric.key].median : null));
  if (values.every((v) => v === null)) {
    return (
      <Card title={metric.label}>
        <p className="text-sm text-slate-500">Not available in this run.</p>
      </Card>
    );
  }
  const { divisor, label } = chartScale(metric.unit, values);
  const data = modes.map((m, index) => ({
    name: m.label,
    key: m.key,
    value: values[index] === null ? null : Number((values[index] / divisor).toFixed(2)),
  }));
  return (
    <Card title={metric.label}>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e3df" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
            <YAxis tick={{ fontSize: 11 }} unit={` ${label}`} width={70} />
            <Tooltip formatter={(value) => [`${value} ${label}`, "Median"]} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="value" position="top" style={{ fontSize: 11, fill: "#0b0b0b" }} />
              {data.map((entry) => (
                <Cell key={entry.key} fill={MODE_COLORS[entry.key]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function ScalingChart({ scaling, modes }) {
  const depths = [...new Set(Object.values(scaling).flat().map((p) => p.depth))].sort((a, b) => a - b);
  if (depths.length === 0) return null;
  const data = depths.map((depth) => {
    const row = { depth };
    for (const mode of modes) {
      const point = (scaling[mode.key] || []).find((p) => p.depth === depth);
      row[mode.key] = point && point.prove_end_to_end_ns ? Number((point.prove_end_to_end_ns / 1e6).toFixed(3)) : null;
    }
    return row;
  });
  return (
    <Card title="End-to-end proving vs tree depth" icon={TrendingUp}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e3df" />
            <XAxis dataKey="depth" tick={{ fontSize: 11 }} label={{ value: "tree depth", position: "insideBottom", offset: -2, fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} unit=" ms" width={60} />
            <Tooltip formatter={(value, name) => [value === null ? "Not available" : `${value} ms`, modes.find((m) => m.key === name).label]} />
            <Legend formatter={(key) => modes.find((m) => m.key === key).label} />
            {modes.map((mode) => (
              <Line key={mode.key} dataKey={mode.key} stroke={MODE_COLORS[mode.key]} strokeWidth={2} dot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-slate-500">Zero-knowledge mode supports tree depth 7 and above.</p>
    </Card>
  );
}

export default function Benchmarks() {
  const [runs, setRuns] = useState([]);
  const [run, setRun] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    api("/benchmarks").then((response) => {
      if (response.ok) {
        setRuns(response.data.runs);
        setRun(response.data.defaultRun);
      } else setReport(response);
    });
  }, []);

  useEffect(() => {
    if (run) api(`/benchmarks/${run}`).then(setReport);
  }, [run]);

  const data = report && report.ok ? report.data : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Benchmark Results</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Recorded measurements, read from the evaluation result files. Nothing is re-run here. Values are medians
            of paired runs at depth 7 (128 credentials).
          </p>
        </div>
        {runs.length > 0 && (
          <label className="text-sm text-slate-600">
            Result run{" "}
            <select value={run || ""} onChange={(event) => setRun(event.target.value)} className="ml-2 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm">
              {runs.map((r) => (
                <option key={r.run} value={r.run}>
                  {r.run}
                  {r.includesZk ? "" : " (no ZK)"}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      <Message result={report && !report.ok ? report : null} />
      {runs.length === 0 && report === null && <p className="text-sm text-slate-500">No benchmark results found.</p>}

      {data && (
        <>
          <Card title="Measured values" icon={BarChart3}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Metric</th>
                    {data.modes.map((m) => (
                      <th key={m.key} className="py-2 pr-4 text-right font-medium">
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: MODE_COLORS[m.key] }} />
                        {m.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.metrics.map((metric) => (
                    <tr key={metric.key} className="border-b border-slate-100">
                      <td className="py-2 pr-4 text-slate-700">{metric.label}</td>
                      {data.modes.map((m) => {
                        const value = m.metrics[metric.key];
                        return (
                          <td key={m.key} className="py-2 pr-4 text-right tabular-nums text-slate-900">
                            {formatValue(value && value.median, metric.unit)}
                            {value && value.n > 1 && (
                              <span className="block text-xs text-slate-400">
                                n = {value.n}, sd {formatValue(value.stdev, metric.unit)}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Reported security bits (conjectured / proven list-decoding / proven unique-decoding)</td>
                    {data.modes.map((m) => (
                      <td key={m.key} className="py-2 pr-4 text-right tabular-nums text-slate-900">
                        {m.security ? `${m.security.conjectured} / ${m.security.ldr} / ${m.security.udr}` : "Not available"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            {data.metrics.map((metric) => (
              <MetricChart key={metric.key} metric={metric} modes={data.modes} />
            ))}
          </div>

          <ScalingChart scaling={data.scaling} modes={data.modes} />

          <Card title="Environment and method" icon={Info}>
            <Fields>
              <Field label="Recorded">{data.environment.timestamp || "Not available"}</Field>
              <Field label="CPU">{data.environment.cpu || "Not available"}</Field>
              <Field label="Kernel">{data.environment.kernel || "Not available"}</Field>
              <Field label="Compiler">{data.environment.rustc || "Not available"}</Field>
              <Field label="Source revision">{data.environment.revision || "Not available"}</Field>
              <Field label="Runs per configuration">{data.environment.runsPerConfiguration ?? "Not available"}</Field>
              <Field label="Verification warm-up / timed iterations">
                {data.environment.verifyWarmupIterations ?? "?"} / {data.environment.verifyTimedIterations ?? "?"}
              </Field>
            </Fields>
            <p className="mt-3 text-xs text-slate-500">
              Each configuration runs in fresh processes pinned to one core, in rotating order. Proving times are
              warm medians; verification and proof size are medians over 30 witnesses; heap is allocator-tracked
              and RSS is the process peak. See docs/benchmarking.md for full definitions.
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
