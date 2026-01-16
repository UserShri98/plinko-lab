import { useState, useEffect, useRef } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not defined");
}

function PlinkoCanvas({ path = [], pegMap = null, reducedMotion }) {
  const ref = useRef();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const W = Math.min(560, window.innerWidth - 48);
    const H = Math.floor((W / 3) * 4);
    canvas.width = W;
    canvas.height = H;

    const R = 12;
    const top = 60;
    const rowGap = Math.max(24, Math.floor((H - 220) / R));
    const pegRadius = 6;
    const centerX = W / 2;
    const binWidth = W / (R + 1);

    function drawBoard() {
      ctx.clearRect(0, 0, W, H);
      
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#f8fafc");
      g.addColorStop(0.5, "#e0f2fe");
      g.addColorStop(1, "#dbeafe");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < W; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, H);
        ctx.stroke();
      }

      for (let r = 0; r < R; r++) {
        const count = r + 1;
        for (let i = 0; i < count; i++) {
          const x = centerX + (i - r / 2) * binWidth;
          const y = top + r * rowGap;
          let fill = '#475569';
          let glow = false;
          
          if (pegMap && pegMap[r] && typeof pegMap[r][i] === 'number') {
            const bias = pegMap[r][i];
            let norm = (bias - 0.4) / 0.2;
            if (!isFinite(norm)) norm = 0.5;
            norm = Math.max(0, Math.min(1, norm));
            const hue = (1 - norm) * 240;
            fill = `hsl(${hue}deg 80% 50%)`;
            glow = true;
          }
          
          if (glow) {
            ctx.save();
            ctx.shadowColor = fill;
            ctx.shadowBlur = 8;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
          }
          
          ctx.beginPath();
          ctx.fillStyle = fill;
          ctx.arc(x, y, pegRadius, 0, Math.PI * 2);
          ctx.fill();
          
          if (glow) {
            ctx.restore();
          }
          
          ctx.strokeStyle = 'rgba(0,0,0,0.15)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          
          ctx.beginPath();
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.arc(x - 1.5, y - 1.5, pegRadius * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const paytable = [10, 8, 6, 4, 3, 2, 1, 2, 3, 4, 6, 8, 10];
      for (let b = 0; b <= R; b++) {
        const x = b * binWidth;
        const mult = paytable[b];
        
        const intensity = (mult - 1) / 9;
        const binGrad = ctx.createLinearGradient(x, H - 100, x, H);
        binGrad.addColorStop(0, `rgba(59, 130, 246, ${0.3 + intensity * 0.4})`);
        binGrad.addColorStop(1, `rgba(37, 99, 235, ${0.5 + intensity * 0.5})`);
        
        ctx.fillStyle = binGrad;
        const binX = x + 3;
        const binW = Math.max(2, Math.floor(binWidth) - 8);
        ctx.fillRect(binX, H - 100, binW, 100);
        
        ctx.strokeStyle = 'rgba(30, 58, 138, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(binX, H - 100, binW, 100);
        
        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(b, x + binWidth / 2, H - 50);
        
        ctx.fillStyle = mult >= 6 ? "#dc2626" : "#059669";
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText(`${mult}×`, x + binWidth / 2, H - 30);
      }

      if (pegMap) {
        const lgW = 160;
        const lgH = 16;
        const lgX = W - lgW - 16;
        const lgY = 16;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillRect(lgX - 6, lgY - 6, lgW + 12, lgH + 40);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(lgX - 6, lgY - 6, lgW + 12, lgH + 40);
        
        const grad = ctx.createLinearGradient(lgX, 0, lgX + lgW, 0);
        grad.addColorStop(0, 'hsl(240deg 80% 50%)');
        grad.addColorStop(0.5, 'hsl(120deg 80% 50%)');
        grad.addColorStop(1, 'hsl(0deg 80% 50%)');
        ctx.fillStyle = grad;
        ctx.fillRect(lgX, lgY, lgW, lgH);
        ctx.strokeStyle = 'rgba(15,23,42,0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(lgX, lgY, lgW, lgH);
        
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('← Left 0.4', lgX, lgY + lgH + 18);
        ctx.textAlign = 'right';
        ctx.fillText('Right 0.6 →', lgX + lgW, lgY + lgH + 18);
      }
    }

    let x = centerX;
    let y = 20;
    let row = 0;
    let landed = false;
    let pulseFrame = 0;
    let targetX = centerX;

    function animate() {
      drawBoard();

      ctx.save();
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 15;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      const ballGrad = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, 11);
      ballGrad.addColorStop(0, '#fca5a5');
      ballGrad.addColorStop(0.7, '#ef4444');
      ballGrad.addColorStop(1, '#b91c1c');
      
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fillStyle = ballGrad;
      ctx.fill();
      
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.arc(x - 3, y - 3, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();

      if (row < path.length) {
        const speed = reducedMotion ? 20 : 7;
        y += speed;
        const targetY = top + row * rowGap + 10;
        
        const dx = targetX - x;
        x += dx * 0.15;
        
        if (y > targetY) {
          const shift = binWidth / 2;
          targetX = x + (path[row] === "R" ? shift : -shift);
          row++;
        }
      } else if (!landed) {
        landed = true;
        pulseFrame = 0;
      }

      if (landed) {
        pulseFrame++;
        const alpha = Math.max(0, 1 - pulseFrame / 50);
        const bin = Math.min(row, R);
        const bx = bin * binWidth + binWidth / 2;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        
        for (let i = 0; i < 3; i++) {
          const offset = i * 15;
          const ringAlpha = alpha * (1 - i * 0.3);
          ctx.globalAlpha = ringAlpha;
          
          const pulseGrad = ctx.createRadialGradient(bx, H - 50, 0, bx, H - 50, binWidth * 0.8 + pulseFrame * 0.8 + offset);
          pulseGrad.addColorStop(0, '#fbbf24');
          pulseGrad.addColorStop(0.5, '#f59e0b');
          pulseGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          
          ctx.fillStyle = pulseGrad;
          ctx.beginPath();
          ctx.ellipse(bx, H - 50, binWidth * 0.7 + pulseFrame * 0.7 + offset, 25 + pulseFrame * 0.5 + offset, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      }

      if (!landed || pulseFrame < 50) requestAnimationFrame(animate);
    }

    drawBoard();
    if (path && path.length) {
      x = centerX;
      y = 20;
      row = 0;
      landed = false;
      targetX = centerX;
      requestAnimationFrame(animate);
    }
  }, [path, pegMap, reducedMotion]);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-2xl p-4 border-2 border-slate-200 overflow-hidden">
        <canvas ref={ref} className="w-full rounded-lg" />
      </div>
    </div>
  );
}

async function verifyRound(data) {
  const response = await fetch(`${BASE_URL}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
}

async function getRound(id) {
  const response = await fetch(`${BASE_URL}/rounds/${id}`);
  return response.json();
}


export default function Verify() {
  const [form, setForm] = useState({});
  const [result, setResult] = useState(null);
  const [loaded, setLoaded] = useState(null);
  const [roundIdInput, setRoundIdInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function submit() {
    if (isVerifying) return;
    setIsVerifying(true);
    try {
      const res = await verifyRound(form);
      setResult(res);
    } catch (error) {
      console.error("Verification error:", error);
    } finally {
      setIsVerifying(false);
    }
  }

  async function loadRound(id) {
    if (!id || isLoading) return;
    setIsLoading(true);
    try {
      const r = await getRound(id);
      setLoaded(r);
      setForm({ 
        serverSeed: r.serverSeed, 
        clientSeed: r.clientSeed, 
        nonce: r.nonce, 
        dropColumn: r.dropColumn 
      });
      const res = await verifyRound({ 
        serverSeed: r.serverSeed, 
        clientSeed: r.clientSeed, 
        nonce: r.nonce, 
        dropColumn: r.dropColumn 
      });
      setResult(res);
    } catch (error) {
      console.error("Load error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2">
              🔍 Round Verifier
            </h1>
            <p className="text-blue-100 text-sm md:text-base">
              Verify the fairness of any Plinko round using cryptographic proof
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>⚡</span> Quick Load Round
              </h3>
              <div className="flex gap-2">
                <input 
                  placeholder="Enter Round ID..." 
                  className="flex-1 px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-sm"
                  value={roundIdInput}
                  onChange={(e) => setRoundIdInput(e.target.value)}
                  onKeyDown={(e) => { 
                    if (e.key === 'Enter') loadRound(roundIdInput);
                  }}
                />
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => loadRound(roundIdInput)}
                  disabled={isLoading || !roundIdInput}
                >
                  {isLoading ? "Loading..." : "Load"}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>✍️</span> Manual Verification
              </h3>
              <div className="space-y-4">
                {[
                  { key: "serverSeed", label: "Server Seed", placeholder: "Enter server seed..." },
                  { key: "clientSeed", label: "Client Seed", placeholder: "Enter client seed..." },
                  { key: "nonce", label: "Nonce", placeholder: "Enter nonce..." },
                  { key: "dropColumn", label: "Drop Column (0-12)", placeholder: "Enter drop column...", type: "number" }
                ].map(({ key, label, placeholder, type = "text" }) => (
                  <div key={key}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {label}
                    </label>
                    <input
                      type={type}
                      placeholder={placeholder}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-sm"
                      value={form[key] ?? ''}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    />
                  </div>
                ))}
                
                <button 
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-lg shadow-md hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={submit}
                  disabled={isVerifying}
                >
                  {isVerifying ? "Verifying..." : "🔐 Verify Round"}
                </button>
              </div>
            </div>

            {loaded && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6 border-2 border-blue-200">
                <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <span>📦</span> Loaded Round Data
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-xs text-slate-600 mb-1 font-medium">Round ID</div>
                    <div className="font-mono text-slate-800 break-all">{loaded._id}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1 font-medium">Commit Hash</div>
                      <div className="font-mono text-xs text-slate-800 truncate" title={loaded.commitHex}>
                        {loaded.commitHex?.slice(0, 12)}...
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1 font-medium">PegMap Hash</div>
                      <div className="font-mono text-xs text-slate-800 truncate" title={loaded.pegMapHash}>
                        {loaded.pegMapHash?.slice(0, 12)}...
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1 font-medium">Bin</div>
                      <div className="text-lg font-bold text-blue-600">{loaded.binIndex ?? '-'}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1 font-medium">Payout</div>
                      <div className="text-lg font-bold text-emerald-600">{loaded.payoutMultiplier ?? '-'}×</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1 font-medium">Bet</div>
                      <div className="text-lg font-bold text-slate-800">{loaded.betCents ?? '-'}¢</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {result ? (
              <>
                <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span>✅</span> Verification Result
                  </h4>
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                    <pre className="text-xs font-mono text-slate-700 overflow-auto max-h-96 whitespace-pre-wrap break-words">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                  <h4 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span>🎬</span> Visual Replay
                  </h4>
                  <PlinkoCanvas 
                    path={result.pathJson ?? []} 
                    pegMap={result.pegMap ?? null} 
                    reducedMotion={false} 
                  />
                </div>
              </>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 border border-slate-200 text-center">
                <div className="text-8xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">
                  No Results Yet
                </h3>
                <p className="text-slate-500 text-sm">
                  Load a round or enter verification details to see results
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl shadow-lg p-6 border-2 border-amber-200">
          <h3 className="text-lg font-bold text-amber-900 mb-3 flex items-center gap-2">
            <span>ℹ️</span> How Verification Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-amber-900">
            <div className="bg-white p-4 rounded-lg">
              <div className="font-bold mb-2">1️⃣ Commitment</div>
              <p className="text-xs text-amber-800">
                Before the game, the server commits to a hash of the outcome, ensuring it cannot be changed.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="font-bold mb-2">2️⃣ Player Input</div>
              <p className="text-xs text-amber-800">
                You can provide a client seed to influence the randomness, making the outcome truly unpredictable.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="font-bold mb-2">3️⃣ Verification</div>
              <p className="text-xs text-amber-800">
                After the game, all seeds are revealed so you can verify the outcome matches the original commitment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}