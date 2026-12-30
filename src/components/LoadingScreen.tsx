import React from 'react';

export default function LoadingScreen() {
  return (
    <main className="rc-cost-loader-screen" role="status" aria-live="polite" aria-label="Calculating costs, loading room data">
      <style>{`
        .rc-cost-loader-screen{position:fixed;inset:0;z-index:9999;display:flex;min-height:100svh;width:100%;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(135deg,#fff 0%,#f0fdf4 52%,#eff6ff 100%);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
        .rc-cost-loader-wrapper{display:flex;flex-direction:column;align-items:center;gap:26px}
        .rc-cost-loader-scene{width:72px;height:72px;perspective:720px}
        .rc-cost-loader-cube{position:relative;width:100%;height:100%;transform-style:preserve-3d;animation:rcCostSpin3D 2.6s infinite cubic-bezier(.37,0,.23,1)}
        .rc-cost-loader-face{position:absolute;display:flex;width:72px;height:72px;align-items:center;justify-content:center;overflow:hidden;border:1.5px solid rgba(255,255,255,.55);border-radius:16px;color:#fff;font-size:30px;font-weight:800;background:linear-gradient(145deg,rgba(255,255,255,.22),transparent 45%),linear-gradient(135deg,#22c55e 0%,#16a34a 55%,#14532d 100%);box-shadow:inset 0 2px 6px rgba(255,255,255,.35),inset 0 -4px 10px rgba(6,78,59,.45),0 0 24px rgba(34,197,94,.32);backface-visibility:visible}
        .rc-cost-loader-face:after{position:absolute;top:-120%;left:-120%;width:70%;height:320%;content:"";transform:rotate(28deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.32),transparent);animation:rcCostFaceShine 2.6s infinite ease-in-out}
        .rc-cost-loader-front{transform:translateZ(36px)}.rc-cost-loader-back{transform:rotateY(180deg) translateZ(36px)}.rc-cost-loader-right{transform:rotateY(90deg) translateZ(36px)}.rc-cost-loader-left{transform:rotateY(-90deg) translateZ(36px)}.rc-cost-loader-top{transform:rotateX(90deg) translateZ(36px)}.rc-cost-loader-bottom{transform:rotateX(-90deg) translateZ(36px)}
        .rc-cost-loader-shadow{width:56px;height:11px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(21,128,61,.36) 0%,rgba(21,128,61,0) 75%);filter:blur(3px);animation:rcCostShadowPulse 2.6s infinite cubic-bezier(.37,0,.23,1)}
        .rc-cost-loader-text{background:linear-gradient(90deg,#14532d 0%,#22c55e 45%,#15803d 90%);background-size:220% 100%;background-clip:text;color:transparent;-webkit-background-clip:text;font-size:14px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;animation:rcCostTextShimmer 2.2s linear infinite}
        .rc-cost-loader-dots:after{content:"";animation:rcCostDots 1.5s infinite steps(4,end)}
        @keyframes rcCostSpin3D{0%{transform:translateY(0) rotateX(12deg) rotateY(0deg) scale(1)}25%{transform:translateY(-10px) rotateX(102deg) rotateY(90deg) scale(1.04)}50%{transform:translateY(-18px) rotateX(192deg) rotateY(180deg) scale(1.06)}75%{transform:translateY(-9px) rotateX(282deg) rotateY(270deg) scale(1.03)}100%{transform:translateY(0) rotateX(372deg) rotateY(360deg) scale(1)}}
        @keyframes rcCostFaceShine{0%,60%{left:-120%}100%{left:180%}}
        @keyframes rcCostShadowPulse{0%,100%{transform:scale(1);opacity:.55}50%{transform:scale(.58);opacity:.18}}
        @keyframes rcCostTextShimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}
        @keyframes rcCostDots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
        @media(prefers-reduced-motion:reduce){.rc-cost-loader-cube,.rc-cost-loader-face:after,.rc-cost-loader-shadow,.rc-cost-loader-text,.rc-cost-loader-dots:after{animation:none}}
      `}</style>
      <div className="rc-cost-loader-wrapper">
        <div className="rc-cost-loader-scene" aria-hidden="true">
          <div className="rc-cost-loader-cube">
            <div className="rc-cost-loader-face rc-cost-loader-front">₹</div>
            <div className="rc-cost-loader-face rc-cost-loader-back">₹</div>
            <div className="rc-cost-loader-face rc-cost-loader-right">+</div>
            <div className="rc-cost-loader-face rc-cost-loader-left">−</div>
            <div className="rc-cost-loader-face rc-cost-loader-top">₹</div>
            <div className="rc-cost-loader-face rc-cost-loader-bottom">₹</div>
          </div>
        </div>
        <div className="rc-cost-loader-shadow" aria-hidden="true" />
        <div className="rc-cost-loader-text">Calculating Costs<span className="rc-cost-loader-dots" />
        </div>
      </div>
    </main>
  );
}
