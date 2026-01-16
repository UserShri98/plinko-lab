import { useState, useEffect, useRef } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not defined");
}

async function commitRound() {
  const response = await fetch(`${BASE_URL}/rounds/commit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  return response.json();
}

async function startRound(roundId, data) {
  const response = await fetch(`${BASE_URL}/rounds/${roundId}/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
}

async function revealRound(roundId) {
  const response = await fetch(`${BASE_URL}/rounds/${roundId}/reveal`, {
    method: 'POST'
  });
  return response.json();
}

async function getRounds(limit) {
  const response = await fetch(`${BASE_URL}/rounds?limit=${limit}`);
  return response.json();
}

async function getRound(id) {
  const response = await fetch(`${BASE_URL}/rounds/${id}`);
  return response.json();
}


function Confetti({ show }) {
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 flex justify-center items-start z-50">
      <div className="w-full h-screen relative overflow-hidden">
        {[...Array(50)].map((_, i) => {
          const delay = i * 30;
          const left = Math.random() * 100;
          const rotation = Math.random() * 360;
          const duration = 2000 + Math.random() * 1000;
          
          return (
            <span
              key={i}
              className="absolute text-3xl animate-confetti"
              style={{
                left: `${left}%`,
                top: '-50px',
                transform: `rotate(${rotation}deg)`,
                animation: `confetti-fall ${duration}ms ${delay}ms ease-out forwards`,
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
              }}
            >
              {['🎉','🎊','✨','⭐','🌟','💫'][i % 6]}
            </span>
          );
        })}
      </div>
      <style>{`
        @keyframes confetti-fall {
          0% { 
            transform: translateY(0) rotate(0deg) scale(1);
            opacity: 1;
          }
          50% {
            opacity: 1;
          }
          100% { 
            transform: translateY(100vh) rotate(720deg) scale(0.5);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// Controls Component
function Controls({
  clientSeed,
  setClientSeed,
  dropColumn,
  setDropColumn,
  betCents,
  setBetCents,
  onDrop
}) {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl p-4 md:p-6 shadow-sm border border-slate-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Client Seed (Optional)
            </label>
            <input
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all placeholder-slate-400 text-slate-700"
              placeholder="Enter custom seed for provable fairness..."
              value={clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Drop Column
            </label>
            <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-200">
              <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
                {[...Array(13)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setDropColumn(i)}
                    className={`min-w-[36px] h-10 rounded-md text-sm font-semibold transition-all transform ${
                      i === dropColumn 
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg scale-110' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-105'
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Bet Amount (cents)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">¢</span>
              <input
                className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-700 font-medium"
                placeholder="100"
                type="number"
                min={1}
                step={10}
                value={betCents}
                onChange={(e) => setBetCents(Math.max(1, Number(e.target.value)))}
              />
            </div>
          </div>

          <button 
            className="w-full py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 active:scale-95 transition-all font-bold text-lg tracking-wide relative overflow-hidden group"
            onClick={onDrop}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 opacity-0 group-hover:opacity-20 transition-opacity"></span>
            <span className="relative flex items-center justify-center gap-2">
              🎯 Drop Ball
            </span>
          </button>

          <div className="text-xs text-slate-500 text-center space-y-1">
            <div>💡 <strong>Keyboard shortcuts:</strong></div>
            <div>← → to select column • Space to drop</div>
          </div>
        </div>
      </div>
    </div>
  );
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

function useKeyboardControls({ onLeft, onRight, onDrop }) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowLeft") onLeft();
      if (e.key === "ArrowRight") onRight();
      if (e.key === " ") {
        e.preventDefault();
        onDrop();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onLeft, onRight, onDrop]);
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const handler = () => setReduced(media.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  return reduced;
}

export default function Game() {
  const [clientSeed, setClientSeed] = useState("");
  const [dropColumn, setDropColumn] = useState(6);
  const [path, setPath] = useState([]);
  const [pegMap, setPegMap] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [betCents, setBetCents] = useState(100);
  const [roundId, setRoundId] = useState(null);
  const [commitHex, setCommitHex] = useState(null);
  const [roundInfo, setRoundInfo] = useState(null);
  const [history, setHistory] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const reducedMotion = usePrefersReducedMotion();

  async function play() {
    if (isPlaying) return;
    setIsPlaying(true);
    setConfetti(false);

    try {
      const commitRes = await commitRound();
      setRoundId(commitRes.roundId);
      setCommitHex(commitRes.commitHex);

      const { roundId } = commitRes;
      const startRes = await startRound(roundId, {
        clientSeed,
        betCents,
        dropColumn
      });
      setPegMap(startRes.pegMap ?? null);

      const result = await revealRound(roundId);
      setPath(result.pathJson);
      setRoundInfo({
        binIndex: result.binIndex,
        payoutMultiplier: result.payoutMultiplier,
        betCents: result.betCents,
        commitHex: result.commitHex,
        pegMapHash: result.pegMapHash,
        clientSeed: result.clientSeed,
        nonce: result.nonce,
        serverSeed: result.serverSeed
      });

      setTimeout(() => {
        setConfetti(true);
        setIsPlaying(false);
      }, 1400);

      const rounds = await getRounds(12);
      setHistory(rounds);
    } catch (error) {
      console.error("Error during play:", error);
      setIsPlaying(false);
    }
  }

  useKeyboardControls({
    onLeft: () => setDropColumn(c => Math.max(0, c - 1)),
    onRight: () => setDropColumn(c => Math.min(12, c + 1)),
    onDrop: play
  });

  useEffect(() => {
    let mounted = true;
    getRounds(12).then(r => { if (mounted) setHistory(r); }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  const paytable = [10, 8, 6, 4, 3, 2, 1, 2, 3, 4, 6, 8, 10];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2">
              🎰 Provably Fair Plinko
            </h1>
            <p className="text-blue-100 text-sm md:text-base">
              Transparent, verifiable, and fun! Every drop is cryptographically secured.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Controls
              clientSeed={clientSeed}
              setClientSeed={setClientSeed}
              dropColumn={dropColumn}
              setDropColumn={setDropColumn}
              betCents={betCents}
              setBetCents={setBetCents}
              onDrop={play}
            />

            <div className="relative">
              <PlinkoCanvas path={path} pegMap={pegMap} reducedMotion={reducedMotion} />
              {isPlaying && (
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border-2 border-blue-500 animate-pulse">
                  <span className="text-sm font-semibold text-blue-600">🎲 Playing...</span>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>💰</span> Paytable
              </h3>
              <div className="overflow-x-auto pb-2">
                <div className="flex gap-2 min-w-max">
                  {paytable.map((m, i) => (
                    <div 
                      key={i} 
                      className={`min-w-[60px] px-3 py-3 rounded-lg text-center transition-all ${
                        i === dropColumn 
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg scale-110 ring-4 ring-blue-300' 
                          : 'bg-gradient-to-br from-slate-100 to-slate-200 hover:shadow-md hover:scale-105'
                      }`}
                    >
                      <div className={`text-sm font-bold ${i === dropColumn ? 'text-white' : 'text-slate-700'}`}>
                        Bin {i}
                      </div>
                      <div className={`text-lg font-extrabold mt-1 ${
                        i === dropColumn 
                          ? 'text-white' 
                          : m >= 6 ? 'text-red-600' : 'text-emerald-600'
                      }`}>
                        {m}×
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>📊</span> Round Summary
              </h4>
              {roundId ? (
                <div className="space-y-3">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                    <div className="text-xs text-slate-600 mb-1">Round ID</div>
                    <div className="text-sm font-mono font-semibold text-slate-800 break-all">{roundId}</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1">Bin</div>
                      <div className="text-2xl font-bold text-blue-600">{roundInfo?.binIndex ?? '-'}</div>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <div className="text-xs text-slate-600 mb-1">Payout</div>
                      <div className="text-2xl font-bold text-emerald-600">{roundInfo?.payoutMultiplier ?? '-'}×</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">Bet Amount:</span>
                      <span className="font-bold text-slate-800">{roundInfo?.betCents ?? betCents}¢</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">Commit Hash:</span>
                      <span className="font-mono text-slate-800 truncate ml-2" title={commitHex}>
                        {commitHex ? `${commitHex.slice(0, 8)}...` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-600 font-medium">Peg Map Hash:</span>
                      <span className="font-mono text-slate-800 truncate ml-2" title={roundInfo?.pegMapHash}>
                        {roundInfo?.pegMapHash ? `${roundInfo.pegMapHash.slice(0, 8)}...` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-slate-600 font-medium">Server Seed:</span>
                      <span className="font-mono text-slate-800 truncate ml-2" title={roundInfo?.serverSeed}>
                        {roundInfo?.serverSeed ? `${roundInfo.serverSeed.slice(0, 8)}...` : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-3">🎲</div>
                  <div className="text-sm text-slate-500">Drop a ball to see round details</div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
              <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>🕒</span> Recent Rounds
              </h4>
              <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin">
                {history.length > 0 ? (
                  history.map(r => (
                    <div key={r._id} className="bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 rounded-lg p-3 hover:shadow-md transition-all">
                      <div className="flex justify-between items-center">
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-xs text-slate-600 truncate mb-1" title={r._id}>
                            {r._id.slice(0, 12)}...
                          </div>
                          <div className="flex gap-3 text-xs">
                            <span className="font-semibold text-blue-600">Bin {r.binIndex ?? '-'}</span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-700">{r.betCents ?? '-'}¢</span>
                          </div>
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button 
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors font-medium"
                            onClick={async () => {
                              const full = await getRound(r._id);
                              setPegMap(full.pegMap ?? null);
                              setPath(full.pathJson ?? []);
                              setRoundInfo({
                                binIndex: full.binIndex,
                                payoutMultiplier: full.payoutMultiplier,
                                betCents: full.betCents,
                                commitHex: full.commitHex,
                                pegMapHash: full.pegMapHash,
                                clientSeed: full.clientSeed,
                                nonce: full.nonce,
                                serverSeed: full.serverSeed
                              });
                              setRoundId(full._id);
                              setCommitHex(full.commitHex);
                            }}
                          >
                            Load
                          </button>
                          <button 
                            className="px-2 py-1 bg-slate-200 text-slate-700 text-xs rounded-md hover:bg-slate-300 transition-colors"
                            onClick={() => {
                              navigator.clipboard?.writeText(r._id);
                            }}
                            title="Copy ID"
                          >
                            📋
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <div className="text-4xl mb-2">📭</div>
                    <div className="text-sm">No rounds yet</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Confetti show={confetti} />
    </div>
  );
}