export default function Confetti({ show }) {
  if (!show) return null;

  return (
    <div className="pointer-events-none fixed inset-0 flex items-start justify-center z-50">
      <div className="w-full max-w-4xl h-64 relative overflow-visible">
        {[...Array(24)].map((_, i) => (
          <span
            key={i}
            className="absolute text-2xl"
            style={{
              left: `${(i / 24) * 100}%`,
              transform: `translateX(-50%)`,
              animation: `confetti-fall 1200ms ${i * 50}ms cubic-bezier(.2,.8,.2,1) forwards`
            }}
          >
            {['🎉','🎊','✨','⭐'][i % 4]}
          </span>
        ))}

        <style>{`\n          @keyframes confetti-fall {\n            0% { transform: translateX(-50%) translateY(-20px) rotate(0deg); opacity: 1 }\n            100% { transform: translateX(-50%) translateY(220px) rotate(420deg); opacity: 0 }\n          }\n        `}</style>
      </div>
    </div>
  );
}