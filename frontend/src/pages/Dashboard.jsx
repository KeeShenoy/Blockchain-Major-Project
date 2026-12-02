import { Activity, Boxes, Link2, RefreshCw, ShieldCheck } from "lucide-react";
import { formatDuration, shortRoot } from "../api.js";
import { Button, Card, Field, Fields, Message, Status, Steps } from "../components/ui.jsx";

export default function Dashboard({ status, refresh }) {
  const data = status && status.ok ? status.data : null;
  const eth = data && data.ethereum;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential
            Verification on Ethereum
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            A holder proves that their credential belongs to an issued batch, without revealing which one.
            Proofs are transparent STARKs (no trusted setup) generated and verified off-chain by the
            project's Rust implementation. Ethereum stores only the batch's Merkle root.
          </p>
        </div>
        <Button variant="secondary" icon={RefreshCw} onClick={refresh}>
          Refresh
        </Button>
      </header>

      <Message result={status} />

      <Card title="How it works" icon={Activity}>
        <Steps
          steps={[
            "Credential",
            "Merkle commitment",
            "Ethereum-anchored root",
            "ZK proof generation (off-chain)",
            "Off-chain verification",
          ]}
        />
        <p className="mt-3 text-xs text-slate-500">
          The smart contract stores and serves the root. It does not verify proofs; verification runs off-chain
          against the root read from the contract.
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="System status" icon={ShieldCheck}>
          <Fields>
            <Field label="Local adapter">
              {data ? <Status tone="ok">Running</Status> : <Status tone="fail">Not reachable</Status>}
            </Field>
            <Field label="Rust prover / verifier">
              {!data ? <Status>Unknown</Status> : data.binaries.proverVerifier ? <Status tone="ok">Available</Status> : <Status tone="fail">Not built</Status>}
            </Field>
            <Field label="Rust issuer">
              {!data ? <Status>Unknown</Status> : data.binaries.issuer ? <Status tone="ok">Available</Status> : <Status tone="fail">Not built</Status>}
            </Field>
          </Fields>
        </Card>

        <Card title="Ethereum registry" icon={Link2}>
          <Fields>
            <Field label="Local Hardhat node">
              {!eth ? <Status>Unknown</Status> : eth.node === "running" ? <Status tone="ok">Running (chain {eth.chainId})</Status> : <Status tone="fail">Not running</Status>}
            </Field>
            <Field label="CredentialRegistry contract">
              {!eth ? <Status>Unknown</Status> : eth.contract === "deployed" ? <Status tone="ok">Deployed</Status> : <Status tone="warn">{eth.contract === "unknown" ? "Unknown" : "Not deployed"}</Status>}
            </Field>
            <Field label="Root published on-chain" mono>
              {eth && eth.root ? shortRoot(eth.root) : "None"}
            </Field>
          </Fields>
        </Card>

        <Card title="Credential batch" icon={Boxes}>
          <Fields>
            <Field label="Demo batch">
              {data && data.batch ? <Status tone="ok">Issued</Status> : <Status>Not issued yet</Status>}
            </Field>
            <Field label="Batch size">{data && data.batch ? `${data.batch.size} credentials` : "Not available"}</Field>
            <Field label="Current Merkle root" mono>
              {data && data.batch ? shortRoot(data.batch.root) : "Not available"}
            </Field>
          </Fields>
        </Card>

        <Card title="Latest proof" icon={ShieldCheck}>
          <Fields>
            <Field label="Proof generation">
              {data && data.lastProof ? <Status tone="ok">Generated</Status> : <Status>None yet</Status>}
            </Field>
            <Field label="Proving time">{data && data.lastProof ? formatDuration(data.lastProof.provingTimeNs) : "Not available"}</Field>
            <Field label="Verification">
              {!data || !data.lastVerification ? (
                <Status>Not verified yet</Status>
              ) : data.lastVerification.verified ? (
                <Status tone="ok">Accepted</Status>
              ) : (
                <Status tone="fail">Rejected</Status>
              )}
            </Field>
          </Fields>
        </Card>
      </div>
    </div>
  );
}
