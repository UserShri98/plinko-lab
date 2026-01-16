import { useEffect, useRef } from "react";

export default function PlinkoCanvas({ path = [], pegMap = null, reducedMotion }) {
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
            fill = `hsl(${hue}, 80%, 50%)`;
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
        grad.addColorStop(0, 'hsl(240, 80%, 50%)');
        grad.addColorStop(0.5, 'hsl(120, 80%, 50%)');
        grad.addColorStop(1, 'hsl(0, 80%, 50%)');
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