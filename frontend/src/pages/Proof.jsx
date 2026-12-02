import { useEffect, useState } from "react";
import { BadgeCheck, Cpu, ShieldCheck, Workflow } from "lucide-react";
import { api, formatBytes, formatDuration, shortRoot } from "../api.js";
import { Button, Card, Field, Fields, Message, Status, Steps } from "../components/ui.jsx";

export default function Proof({ status, refresh }) {
  const [credentials, setCredentials] = useState([]);
  const [selected, setSelected] = useState(1);
  const [proof, setProof] = useState(null);
  const [verification, setVerification] = useState(null);
  const [error, setError] = useState(null);
  const [running, setRunning] = useState(null);

  useEffect(() => {
    api("/credentials").then((response) => response.ok && setCredentials(response.data));
  }, []);

  useEffect(() => {
    const data = status && status.ok ? status.data : null;
    if (data && data.lastProof && !proof) {
      setProof(data.lastProof);
      setVerification(data.lastVerification);
      setSelected(data.lastProof.credentialId);
    }
  }, [status]);

  const generate = async () => {
    if (running) return;
    setRunning("prove");
    setError(null);
    setVerification(null);
    const response = await api("/proof/generate", { body: { credential: selected } });
    if (response.ok) setProof(response.data);
    else setError(response);
    setRunning(null);
    refresh();
  };

  const verify = async () => {
    if (running || !proof) return;
    setRunning("verify");
    setError(null);
    const response = await api("/proof/verify", { body: { proofId: proof.proofId } });
    if (response.ok) setVerification(response.data);
    else setError(response);
    setRunning(null);
    refresh();
  };

  const batchIssued = credentials.some((c) => c.issued);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Zero-Knowledge Proof</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Generates a real zero-knowledge proof with the project's Rust prover (<code>zk</code> mode), then checks it
          with the Rust verifier against the trusted root. Both run off-chain, on this machine.
        </p>
      </header>

      <Card title="Proving pipeline (zk mode)" icon={Workflow}>
        <Steps steps={["Private witness", "AIR execution trace", "Masked commitments", "DEEP composition", "Low-degree check", "Final proof"]} />
        <p className="mt-3 text-xs text-slate-500">
          In zk mode every committed polynomial is randomized, and the masked DEEP polynomial is sent and checked
          directly at the query positions, so there are no FRI folding rounds at this tree size.
        </p>
      </Card>

      <Card title="1. Select a credential and prove" icon={Cpu}>
        {!batchIssued && (
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
            Issue the demo batch on the Credential & Batch page first.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {credentials.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => !running && setSelected(c.id)}
              disabled={Boolean(running)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                selected === c.id ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-700"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <Button icon={ShieldCheck} onClick={generate} busy={running === "prove"} disabled={!batchIssued || Boolean(running)}>
            {running === "prove" ? "Generating proof…" : "Generate ZK Proof"}
          </Button>
        </div>
        {proof && (
          <div className="mt-5">
            <Fields>
              <Field label="Credential">{proof.credential}</Field>
              <Field label="Status">
                <Status tone="ok">Proof generated</Status>
              </Field>
              <Field label="Proof identifier" mono>
                {proof.proofId}
              </Field>
              <Field label="Proof size">{`${proof.proofSizeBytes.toLocaleString()} bytes (${formatBytes(proof.proofSizeBytes)})`}</Field>
              <Field label="Proving time (measured by the Rust prover)">{formatDuration(proof.provingTimeNs)}</Field>
            </Fields>
          </div>
        )}
      </Card>

      <Card title="2. Verify the proof" icon={BadgeCheck}>
        <Button icon={BadgeCheck} onClick={verify} busy={running === "verify"} disabled={!proof || Boolean(running)}>
          {running === "verify" ? "Verifying…" : "Verify Proof"}
        </Button>
        {verification && (
          <div className="mt-5">
            <Fields>
              <Field label="Result">
                {verification.verified ? <Status tone="ok">Accepted: valid membership proof</Status> : <Status tone="fail">Rejected</Status>}
              </Field>
              {!verification.verified && verification.reason && <Field label="Reason">{verification.reason}</Field>}
              <Field label="Public Merkle root" mono>
                {shortRoot(verification.root)}
              </Field>
              <Field label="Root taken from">{verification.rootSource}</Field>
              <Field label="Verifier wall time (includes process start-up)">{formatDuration(verification.verifierWallTimeNs)}</Field>
            </Fields>
            <p className="mt-3 text-xs text-slate-500">
              The in-process verification time, without start-up, is reported on the Benchmark Results page.
            </p>
          </div>
        )}
        <Message result={error} />
      </Card>
    </div>
  );
}
