export default function Controls({
  clientSeed,
  setClientSeed,
  dropColumn,
  setDropColumn,
  betCents,
  setBetCents,
  onDrop
}) {
  return (
    <div className="controls flex flex-col sm:flex-row items-center gap-4 p-3">
      <div className="flex-1 flex flex-col sm:flex-row gap-3 items-center">
        <input
          className="px-3 py-2 border rounded w-full sm:w-64 placeholder-gray-400"
          placeholder="Client Seed (optional)"
          value={clientSeed}
          onChange={(e) => setClientSeed(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <div className="text-sm text-gray-600 mr-2">Drop</div>
          <div className="flex gap-1 items-center px-2 py-1 bg-slate-50 rounded">
            {[...Array(13)].map((_, i) => (
              <button
                key={i}
                onClick={() => setDropColumn(i)}
                className={`w-7 h-7 rounded text-xs ${i === dropColumn ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-slate-100'}`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          className="px-3 py-2 border rounded w-28 text-right"
          placeholder="Bet"
          type="number"
          min={1}
          value={betCents}
          onChange={(e) => setBetCents(Number(e.target.value))}
        />

        <button className="px-4 py-2 bg-gradient-to-br from-indigo-600 to-blue-500 text-white rounded shadow-md hover:scale-105 transform transition" onClick={onDrop}>
          Drop
        </button>
      </div>
    </div>
  );
}
