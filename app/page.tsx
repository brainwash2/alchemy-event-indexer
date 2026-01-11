"use client";
import { useState } from "react";
import { createPublicClient, http, parseAbiItem, formatUnits } from "viem";
import { mainnet } from "viem/chains";
import { Search, Database, ArrowRight, Loader2, ExternalLink } from "lucide-react";

const ALCHEMY_URL = `https://eth-mainnet.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`;
const USDC_ADDRESS = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";

const TRANSFER_EVENT = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)"
);

const client = createPublicClient({
  chain: mainnet,
  transport: http(ALCHEMY_URL)
});

export default function EventIndexer() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const indexBlockchain = async () => {
    setLoading(true);
    setLogs([]);
    setStatus("Locking block range...");

    try {
      // 1. Get the Current Block Number
      const currentBlock = await client.getBlockNumber();
      
      // 2. HARD MATH: Force exactly 10 blocks.
      // We do NOT use 'latest'. We use specific numbers.
      // Example: 100 to 109 (Range is 10)
      const toBlock = currentBlock;
      const fromBlock = currentBlock - BigInt(9);

      setStatus(`Scanning exact range: ${fromBlock} to ${toBlock} (10 Blocks)...`);

      // 3. The Query
      const rawLogs = await client.getLogs({
        address: USDC_ADDRESS,
        event: TRANSFER_EVENT,
        fromBlock: fromBlock,
        toBlock: toBlock // Fixed end point. No race conditions.
      });

      setStatus(`Found ${rawLogs.length} raw transfers...`);

      // 4. Decode & Filter
      const parsedLogs = rawLogs.map((log) => {
        const value = parseFloat(formatUnits(log.args.value || BigInt(0), 6));
        return {
          hash: log.transactionHash,
          from: log.args.from,
          to: log.args.to,
          value: value,
          block: log.blockNumber
        };
      })
      .filter(tx => tx.value > 5000) // Filter > $5,000 to ensure we see data
      .sort((a, b) => b.value - a.value);

      setLogs(parsedLogs);
      setStatus("Indexing Complete.");

    } catch (error: any) {
      console.error(error);
      setStatus(`Error: ${error.message.slice(0, 60)}...`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-mono p-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex items-center gap-4 mb-10 border-b border-slate-800 pb-6">
          <div className="bg-blue-600 p-3 rounded-lg">
            <Database className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">USDC Whale Watcher</h1>
            <p className="text-slate-400">Ethereum Mainnet Event Indexer</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center justify-between mb-8">
          <div className="text-slate-400 text-sm">
             Target: <span className="text-white font-bold">USDC (Mainnet)</span> <br/>
             Filter: <span className="text-white font-bold">Transfers &gt; $5,000</span> <br/>
             Range: <span className="text-green-400 font-bold">Strict 10 Blocks (Free Tier)</span>
          </div>
          
          <button 
            onClick={indexBlockchain}
            disabled={loading}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Search className="w-4 h-4" />}
            Scan Now
          </button>
        </div>

        {status && <div className="mb-6 text-sm font-mono text-cyan-400">{">"} {status}</div>}

        <div className="bg-black border border-slate-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 bg-slate-900/50 p-4 text-xs text-slate-500 font-bold uppercase tracking-wider">
            <div className="col-span-2">Value (USDC)</div>
            <div className="col-span-4">From</div>
            <div className="col-span-1 text-center">Dir</div>
            <div className="col-span-4">To</div>
            <div className="col-span-1 text-right">Hash</div>
          </div>

          {logs.length === 0 && !loading ? (
             <div className="p-10 text-center text-slate-600 italic">No large transfers in the last 10 blocks (approx 2 mins). Try again shortly.</div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="grid grid-cols-12 p-4 border-b border-slate-800/50 hover:bg-slate-900/30 transition-colors items-center text-sm font-mono">
                <div className="col-span-2 text-green-400 font-bold">
                  ${log.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
                <div className="col-span-4 text-slate-400 truncate pr-4" title={log.from}>{log.from}</div>
                <div className="col-span-1 flex justify-center text-slate-600"><ArrowRight className="w-4 h-4" /></div>
                <div className="col-span-4 text-slate-400 truncate pr-4" title={log.to}>{log.to}</div>
                <div className="col-span-1 text-right">
                  <a href={`https://etherscan.io/tx/${log.hash}`} target="_blank" className="text-blue-500 hover:text-blue-400">
                    <ExternalLink className="w-4 h-4 ml-auto" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
