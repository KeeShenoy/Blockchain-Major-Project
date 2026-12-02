import { useEffect, useState } from "react";
import { Boxes, FilePlus2, Link2, Rocket, Upload } from "lucide-react";
import { api, shortRoot } from "../api.js";
import { Button, Card, ConfirmButton, Field, Fields, Message, Status } from "../components/ui.jsx";

export default function Credentials({ status, refresh }) {
  const [credentials, setCredentials] = useState([]);
  const [selected, setSelected] = useState(1);
  const [result, setResult] = useState(null);
  const [chainResult, setChainResult] = useState(null);
  const [issuing, setIssuing] = useState(false);

  const load = async () => {
    const response = await api("/credentials");
    if (response.ok) setCredentials(response.data);
  };
  useEffect(() => {
    load();
  }, []);

  const data = status && status.ok ? status.data : null;
  const batch = data && data.batch;
  const eth = data && data.ethereum;
  const chainMatches =
    batch && eth && eth.root && eth.root.limb0 === batch.root.limb0 && eth.root.limb1 === batch.root.limb1;

  const issue = async () => {
    setIssuing(true);
    setResult(await api("/batch/issue", { body: {} }));
    setIssuing(false);
    await load();
    await refresh();
  };

  const chainAction = async (path) => {
    setChainResult(await api(path, { body: { confirm: true } }));
    await refresh();
  };

  const credential = credentials.find((c) => c.id === selected);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Credential & Batch</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          The issuer commits a batch of 128 credentials to a Rescue Merkle tree. Three of them are demonstration
          credentials you can prove with. Their contents and Merkle paths stay private; only the root is public.
        </p>
      </header>

      <Card title="1. Issue the demonstration batch" icon={FilePlus2}>
        <p className="text-sm text-slate-600">
          Runs the project's Rust issuer with a fixed seed, so the same batch is produced every time. This writes
          the batch to the frontend's local demo folder; it does not touch the blockchain.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <Button icon={FilePlus2} onClick={issue} busy={issuing}>
            {batch ? "Re-issue demo batch" : "Issue demo batch"}
          </Button>
          {batch && <Status tone="ok">Batch issued</Status>}
        </div>
        <Message result={result} />
      </Card>

      <Card title="2. Choose a demonstration credential" icon={Boxes}>
        <div className="grid gap-3 sm:grid-cols-3">
          {credentials.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c.id)}
              className={`rounded-lg border p-4 text-left transition ${
                selected === c.id ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <p className="font-medium text-slate-900">{c.label}</p>
              <p className="mt-1 text-xs text-slate-500">{c.issued ? "Issued in the demo batch" : "Not issued yet"}</p>
            </button>
          ))}
        </div>
        <div className="mt-5">
          <Fields>
            <Field label="Selected credential">{credential ? credential.label : "Not available"}</Field>
            <Field label="Merkle root of its batch" mono>
              {batch ? shortRoot(batch.root) : "Not available"}
            </Field>
            <Field label="Tree depth">{batch ? `${batch.depth} levels` : "Not available"}</Field>
            <Field label="Batch size">{batch ? `${batch.size} credentials` : "Not available"}</Field>
            <Field label="Authentication path">
              {batch ? `${batch.depth} sibling hashes, held privately by the holder` : "Not available"}
            </Field>
            <Field label="Leaf commitment">Rescue-XLIX hash of the credential (kept private)</Field>
          </Fields>
        </div>
      </Card>

      <Card title="3. Anchor the root on Ethereum" icon={Link2}>
        <Fields>
          <Field label="Local Hardhat node">
            {!eth ? <Status>Unknown</Status> : eth.node === "running" ? <Status tone="ok">Running</Status> : <Status tone="fail">Not running</Status>}
          </Field>
          <Field label="Registry contract">
            {eth && eth.contract === "deployed" ? <Status tone="ok">Deployed</Status> : <Status tone="warn">Not deployed</Status>}
          </Field>
          <Field label="Root on-chain" mono>
            {eth && eth.root ? shortRoot(eth.root) : "None"}
          </Field>
          <Field label="Matches the demo batch">
            {!eth || !eth.root || !batch ? <Status>Not available</Status> : chainMatches ? <Status tone="ok">Yes</Status> : <Status tone="warn">No — publish the demo root</Status>}
          </Field>
        </Fields>
        <div className="mt-4 flex flex-wrap gap-3">
          <ConfirmButton
            label="Deploy registry"
            icon={Rocket}
            disabled={!eth || eth.node !== "running"}
            description="Deploys a new CredentialRegistry contract to the local Hardhat chain with the existing deploy script. This is a blockchain transaction."
            onConfirm={() => chainAction("/ethereum/deploy")}
          />
          <ConfirmButton
            label="Publish root to Ethereum"
            icon={Upload}
            disabled={!eth || eth.contract !== "deployed" || !batch}
            description="Sends a transaction that stores the demo batch's Merkle root in the registry, using the existing publish script. The root is public data."
            onConfirm={() => chainAction("/ethereum/publish")}
          />
        </div>
        {chainResult && chainResult.ok && chainResult.data.transactionHash && (
          <p className="mt-3 break-all text-xs text-slate-600">
            Transaction {chainResult.data.transactionHash} · gas used {chainResult.data.gasUsed}
          </p>
        )}
        {eth && eth.node !== "running" && (
          <p className="mt-3 text-xs text-slate-500">
            Start a local chain first: <code className="rounded bg-slate-100 px-1">cd ethereum && npx hardhat node</code>
          </p>
        )}
        <Message result={chainResult} />
      </Card>
    </div>
  );
}
