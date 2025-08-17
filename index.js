import { useEffect, useState } from "react";

export default function Home() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [tokenName, setTokenName] = useState("");
  const [tokenSymbol, setTokenSymbol] = useState("");
  const [supply, setSupply] = useState("1000000");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (window.solana && window.solana.isPhantom) {
      window.solana.connect({ onlyIfTrusted: true })
        .then(({ publicKey }) => setWalletAddress(publicKey.toString()))
        .catch(() => {});
    }
  }, []);

  const connectWallet = async () => {
    const resp = await window.solana.connect();
    setWalletAddress(resp.publicKey.toString());
  };

  const launchToken = async () => {
    if (!walletAddress) return alert("Connect Phantom wallet first");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND}/launch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tokenName,
          symbol: tokenSymbol,
          supply,
          owner: walletAddress
        }),
      });
      const data = await res.json();
      alert(`Token launched!\nMint: ${data.mint}\nPool: ${data.pool}`);
    } catch (e) {
      alert("Error launching token: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>🚀 Memecoin Launcher</h1>
      {!walletAddress ? (
        <button onClick={connectWallet}>Connect Phantom</button>
      ) : (
        <p>Wallet: {walletAddress}</p>
      )}
      <input placeholder="Token Name" value={tokenName} onChange={e => setTokenName(e.target.value)} />
      <input placeholder="Symbol" value={tokenSymbol} onChange={e => setTokenSymbol(e.target.value)} />
      <input placeholder="Supply" value={supply} onChange={e => setSupply(e.target.value)} />
      <button onClick={launchToken} disabled={loading}>
        {loading ? "Launching..." : "Launch Token"}
      </button>
    </div>
  );
}
