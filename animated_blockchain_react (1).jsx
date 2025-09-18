import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Plus, RefreshCw, Link as LinkIcon, Zap } from "lucide-react";

// Utility helpers
const randHex = (len: number) =>
  Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");

const nowISO = () => new Date().toISOString().replace("T", " ").slice(0, 19);

const makeTx = (i: number) => ({
  id: `tx-${i}-${randHex(4)}`,
  text: `Transaction ${i + 1}: ${randHex(6)} → ${randHex(6)} (${(Math.random() * 2).toFixed(4)} BTC)`
});

const makeBlock = (index: number, prevHash: string) => {
  const txCount = Math.floor(Math.random() * 4) + 2; // 2-5 tx
  const transactions = Array.from({ length: txCount }, (_, i) => makeTx(i));
  return {
    id: `block-${index}-${randHex(4)}`,
    version: "0x20000000",
    timestamp: nowISO(),
    prevHash,
    merkleRoot: randHex(64),
    nonce: Math.floor(Math.random() * 1e6),
    difficulty: `0x${randHex(8)}`,
    transactions
  } as const;
};

const initialPrev = "0".repeat(64);

const chainGradient =
  "bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(56,189,248,.25),transparent),radial-gradient(600px_300px_at_0%_100%,rgba(16,185,129,.2),transparent),radial-gradient(600px_300px_at_100%_100%,rgba(99,102,241,.25),transparent)]";

const Field: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <div className="text-xs uppercase tracking-wide text-cyan-300/80">{label}</div>
    <div className="rounded-xl border border-cyan-300/30 bg-slate-900/50 px-3 py-2 font-mono text-sm text-cyan-100 shadow-inner">
      {value}
    </div>
  </div>
);

const HeaderRow: React.FC<{ label: string }>=({label})=> (
  <div className="flex items-center gap-2 text-cyan-300/90">
    <Zap className="h-4 w-4"/>
    <span className="font-semibold tracking-wide">{label}</span>
  </div>
);

const BlockCard: React.FC<{
  block: ReturnType<typeof makeBlock>;
  index: number;
  pulse?: boolean;
  speed: number;
}> = ({ block, index, pulse, speed }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className={
        "relative w-[360px] min-w-[360px] overflow-hidden rounded-2xl border border-cyan-400/30 bg-slate-900/60 p-4 shadow-xl backdrop-blur " +
        (pulse ? "ring-2 ring-cyan-300/50" : "")
      }
      style={{ boxShadow: "0 0 40px rgba(34,211,238,0.15)" }}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-extrabold tracking-wide text-cyan-200">BLOCK #{index + 1}</h3>
        <div className="flex items-center gap-1 text-xs text-cyan-300/70">
          <LinkIcon className="h-3.5 w-3.5" />
          <span className="font-mono">{block.id.slice(-8)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Version" value={block.version} />
        <Field label="Timestamp" value={block.timestamp} />
        <div className="col-span-2">
          <Field label="Previous Block Hash" value={<span className="break-all">{block.prevHash}</span>} />
        </div>
        <div className="col-span-2">
          <Field label="Merkle Root" value={<span className="break-all">{block.merkleRoot}</span>} />
        </div>
        <Field label="Nonce" value={block.nonce.toString()} />
        <Field label="Difficulty Target" value={block.difficulty} />
      </div>

      <div className="my-3 h-px w-full bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />

      <HeaderRow label="Transaction Data" />
      <div className="mt-2 max-h-36 space-y-2 overflow-hidden">
        <AnimatePresence initial={false}>
          {block.transactions.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{
                x: -20,
                opacity: 0
              }}
              animate={{
                x: [0, 4, 0],
                opacity: 1
              }}
              transition={{
                duration: 1.4 / speed,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.12
              }}
              className="rounded-xl border border-cyan-300/20 bg-slate-800/60 px-3 py-2 font-mono text-[12px] text-cyan-100/90 shadow"
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 blur-2xl">
        <div className="absolute -inset-10 rounded-[40px] bg-cyan-300/10" />
      </div>
    </motion.div>
  );
};

const ArrowConnector: React.FC<{ delay: number; speed: number }>=({delay, speed})=> (
  <div className="relative mx-2 flex w-10 min-w-10 items-center justify-center">
    <motion.div
      className="h-1 w-full rounded-full bg-cyan-300/20"
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1 / speed, repeat: Infinity }}
    />
    <motion.div
      className="absolute h-2 w-2 rounded-full bg-cyan-300 shadow"
      initial={{ x: -16 }}
      animate={{ x: [ -16, 16 ] }}
      transition={{ duration: 1.2 / speed, repeat: Infinity, ease: "easeInOut", delay }}
    />
  </div>
);

const ControlButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className = "", ...props }) => (
  <button
    className={`inline-flex items-center gap-2 rounded-2xl border border-cyan-300/30 bg-slate-900/60 px-4 py-2 text-sm text-cyan-100 shadow hover:border-cyan-200/60 hover:bg-slate-900 ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default function AnimatedBlockchain() {
  const [blocks, setBlocks] = useState(() => [makeBlock(0, initialPrev), makeBlock(1, randHex(64)), makeBlock(2, randHex(64))]);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);

  // Auto-add a block every few seconds when running
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setBlocks((prev) => {
        const last = prev[prev.length - 1];
        const next = makeBlock(prev.length, randHex(64));
        return [...prev.slice(-4), next]; // keep last 4 to stay compact
      });
    }, Math.max(4500 / speed, 1200));
    return () => clearInterval(id);
  }, [running, speed]);

  const addOne = () =>
    setBlocks((prev) => {
      const last = prev[prev.length - 1];
      const next = makeBlock(prev.length, last.merkleRoot.slice(0, 64));
      return [...prev, next];
    });

  const regenerate = () => {
    setBlocks([makeBlock(0, initialPrev), makeBlock(1, randHex(64)), makeBlock(2, randHex(64))]);
  };

  return (
    <div className={`min-h-[90vh] w-full ${chainGradient} relative overflow-hidden p-6`}>
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-black tracking-wide text-cyan-200 drop-shadow">Blockchain Visualization</h1>
            <p className="text-sm text-cyan-100/80">Khối block với Header & Transaction Data, nối chuỗi bằng hash trước đó. Có hoạt ảnh dòng giao dịch và mũi tên lan truyền.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ControlButton onClick={() => setRunning((r) => !r)}>
              {running ? <><Pause className="h-4 w-4"/> Tạm dừng</> : <><Play className="h-4 w-4"/> Tiếp tục</>}
            </ControlButton>
            <ControlButton onClick={addOne}><Plus className="h-4 w-4"/> Thêm block</ControlButton>
            <ControlButton onClick={regenerate}><RefreshCw className="h-4 w-4"/> Tạo lại</ControlButton>
            <div className="ml-2 flex items-center gap-2 rounded-2xl border border-cyan-300/30 bg-slate-900/60 px-3 py-2 text-sm text-cyan-100">
              <span>Tốc độ</span>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="accent-cyan-300"
              />
              <span className="w-6 text-right tabular-nums">{speed.toFixed(1)}x</span>
            </div>
          </div>
        </header>

        <div className="relative overflow-x-auto rounded-3xl border border-cyan-400/20 bg-slate-950/40 p-4 shadow-2xl">
          <div className="flex items-stretch">
            <AnimatePresence initial={false}>
              {blocks.map((b, i) => (
                <React.Fragment key={b.id}>
                  <BlockCard block={b} index={i} pulse={i === blocks.length - 1} speed={speed} />
                  {i < blocks.length - 1 && <ArrowConnector delay={i * 0.1} speed={speed} />}
                </React.Fragment>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <footer className="mt-6 text-xs text-cyan-100/70">
          Gợi ý: dùng nút "Thêm block" để thấy chuỗi dài hơn; kéo thanh tốc độ để tăng/giảm nhịp hoạt ảnh.
        </footer>
      </div>

      {/* Decorative grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-30">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(34,211,238,0.1)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
    </div>
  );
}
