import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { arcTestnet } from "./wagmi";

const ADDR = (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";
const ABI = [
  { name: "setName", type: "function", stateMutability: "nonpayable", inputs: [{ name: "name", type: "string" }], outputs: [] },
  { name: "follow", type: "function", stateMutability: "nonpayable", inputs: [{ name: "target", type: "address" }], outputs: [] },
  { name: "unfollow", type: "function", stateMutability: "nonpayable", inputs: [{ name: "target", type: "address" }], outputs: [] },
  { name: "followingCount", type: "function", stateMutability: "view", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "followerCount", type: "function", stateMutability: "view", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "uint256" }] },
  { name: "isFollowing", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }, { name: "", type: "address" }], outputs: [{ type: "bool" }] },
  { name: "areMutual", type: "function", stateMutability: "view", inputs: [{ name: "a", type: "address" }, { name: "b", type: "address" }], outputs: [{ type: "bool" }] },
  { name: "displayName", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ type: "string" }] },
  { name: "totalConnections", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

const AC = "#22d3ee";

export default function App() {
  const { isConnected, address } = useAccount();
  const [myName, setMyName] = useState("");
  const [target, setTarget] = useState("");
  const [lookupAddr, setLookupAddr] = useState("");
  const [tab, setTab] = useState<"profile"|"lookup">("profile");
  const [done, setDone] = useState<string | null>(null);

  const { data: totalConns } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalConnections", query: { refetchInterval: 8000 } });
  const { data: myFollowing } = useReadContract({ address: ADDR, abi: ABI, functionName: "followingCount", args: [address!], query: { enabled: !!address, refetchInterval: 8000 } });
  const { data: myFollowers } = useReadContract({ address: ADDR, abi: ABI, functionName: "followerCount", args: [address!], query: { enabled: !!address, refetchInterval: 8000 } });
  const { data: myDisplayName } = useReadContract({ address: ADDR, abi: ABI, functionName: "displayName", args: [address!], query: { enabled: !!address } });
  const { data: isFollowingTarget } = useReadContract({ address: ADDR, abi: ABI, functionName: "isFollowing", args: [address!, target as `0x${string}`], query: { enabled: !!address && target.startsWith("0x") && target.length === 42 } });
  const { data: lookupFollowing } = useReadContract({ address: ADDR, abi: ABI, functionName: "followingCount", args: [lookupAddr as `0x${string}`], query: { enabled: lookupAddr.startsWith("0x") && lookupAddr.length === 42 } });
  const { data: lookupFollowers } = useReadContract({ address: ADDR, abi: ABI, functionName: "followerCount", args: [lookupAddr as `0x${string}`], query: { enabled: lookupAddr.startsWith("0x") && lookupAddr.length === 42 } });
  const { data: lookupName } = useReadContract({ address: ADDR, abi: ABI, functionName: "displayName", args: [lookupAddr as `0x${string}`], query: { enabled: lookupAddr.startsWith("0x") && lookupAddr.length === 42 } });

  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  if (isSuccess && !done) { setDone("ok"); setTimeout(() => setDone(null), 3000); }
  const isLoading = isPending || isConfirming;

  return (
    <div className="min-h-screen bg-[#080b14]">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full blur-[100px]" style={{ background: `${AC}15` }} />
      </div>
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 z-50 bg-[#080b14]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🔗</span>
          <span className="font-bold text-white text-lg">Friend<span style={{ color: AC }}>Link</span></span>
          <span className="hidden sm:block text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">Arc Testnet</span>
        </div>
        <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
      </header>
      <main className="relative z-10 max-w-lg mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔗</div>
          <h1 className="text-3xl font-black text-white mb-2">On-chain <span style={{ color: AC }}>Social Graph</span></h1>
          <p className="text-slate-400 text-sm">Follow addresses, build connections, discover mutual friends on Arc.</p>
          <div className="mt-3 inline-flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-full border border-slate-700">
            <span className="text-slate-400 text-sm">{totalConns ? Number(totalConns) : 0} connections made</span>
          </div>
        </div>
        {!isConnected ? (
          <div className="text-center py-8 text-slate-500">Connect wallet to join</div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2 bg-slate-900/60 border border-white/10 rounded-2xl p-1">
              {(["profile", "lookup"] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${tab === t ? "text-black" : "text-slate-400"}`} style={tab === t ? { background: AC } : {}}>
                  {t === "profile" ? "👤 My Profile" : "🔍 Lookup"}
                </button>
              ))}
            </div>
            {tab === "profile" && (
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold">{myDisplayName || address?.slice(0,10) + "..."}</p>
                    <p className="text-slate-500 text-xs font-mono">{address?.slice(0,16)}...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-sm"><span style={{ color: AC }}>{myFollowing?.toString() || 0}</span> following</p>
                    <p className="text-white text-sm"><span style={{ color: AC }}>{myFollowers?.toString() || 0}</span> followers</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input value={myName} onChange={e => setMyName(e.target.value)} placeholder="Set display name..." className="flex-1 bg-slate-800/60 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-cyan-500/60" />
                  <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "setName", args: [myName] })} disabled={isLoading || !myName}
                    className="px-4 py-2 rounded-xl text-sm font-bold text-black disabled:opacity-50" style={{ background: AC }}>Set</button>
                </div>
                <div>
                  <p className="text-slate-400 text-xs mb-2">Follow / Unfollow address</p>
                  <input value={target} onChange={e => setTarget(e.target.value)} placeholder="Address to follow (0x...)" className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-cyan-500/60 mb-2 font-mono" />
                  <div className="flex gap-2">
                    <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "follow", args: [target as `0x${string}`] })}
                      disabled={isLoading || !target.startsWith("0x") || !!isFollowingTarget}
                      className="flex-1 py-2 rounded-xl text-sm font-bold text-black disabled:opacity-50" style={{ background: AC }}>
                      {isFollowingTarget ? "Following ✓" : (isLoading ? "..." : "+ Follow")}
                    </button>
                    {isFollowingTarget && (
                      <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "unfollow", args: [target as `0x${string}`] })}
                        disabled={isLoading} className="flex-1 py-2 rounded-xl text-sm font-bold text-slate-300 bg-slate-700 disabled:opacity-50">
                        Unfollow
                      </button>
                    )}
                  </div>
                </div>
                {done === "ok" && <p className="text-center text-sm font-bold" style={{ color: AC }}>✅ Done!</p>}
                {error && <p className="text-red-400 text-xs text-center">{error.message?.includes("User rejected") ? "Cancelled" : error.message?.slice(0, 80)}</p>}
              </div>
            )}
            {tab === "lookup" && (
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5">
                <input value={lookupAddr} onChange={e => setLookupAddr(e.target.value)} placeholder="Address to look up (0x...)" className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-cyan-500/60 mb-4 font-mono" />
                {lookupFollowing !== undefined && (
                  <div className="rounded-xl p-4 border border-cyan-500/30 bg-cyan-500/5">
                    <p className="text-white font-bold mb-1">{lookupName || lookupAddr.slice(0,10) + "..."}</p>
                    <p className="text-slate-400 text-xs font-mono mb-3">{lookupAddr.slice(0,16)}...</p>
                    <div className="flex gap-4">
                      <div className="text-center"><p className="text-2xl font-black" style={{ color: AC }}>{lookupFollowing.toString()}</p><p className="text-slate-500 text-xs">Following</p></div>
                      <div className="text-center"><p className="text-2xl font-black" style={{ color: AC }}>{lookupFollowers?.toString() || 0}</p><p className="text-slate-500 text-xs">Followers</p></div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <footer className="mt-10 text-center text-xs text-slate-600">
          <p>FriendLink · <a href={`https://testnet.arcscan.app/address/${ADDR}`} target="_blank" rel="noreferrer" className="hover:text-slate-400">{ADDR.slice(0,6)}...{ADDR.slice(-4)}</a> · Chain {arcTestnet.id}</p>
        </footer>
      </main>
    </div>
  );
}