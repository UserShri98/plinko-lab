const { sha256 } = require("./crypto");
const { mulberry32 } = require("./prng");

exports.runEngine = ({ serverSeed, clientSeed, nonce, dropColumn }) => {
  const R = 12;
  const combinedSeed = sha256(`${serverSeed}:${clientSeed}:${nonce}`);
  const rand = mulberry32(combinedSeed);

  const pegMap = [];
  for (let r = 0; r < R; r++) {
    const row = [];
    for (let i = 0; i <= r; i++) {
      const bias = 0.5 + (rand() - 0.5) * 0.2;
      row.push(Number(bias.toFixed(6)));
    }
    pegMap.push(row);
  }

  const pegMapHash = sha256(JSON.stringify(pegMap));

  let pos = 0;
  const path = [];

  for (let r = 0; r < R; r++) {
    const peg = pegMap[r][Math.min(pos, r)];
    const adj = (dropColumn - Math.floor(R / 2)) * 0.01;
    const bias = Math.min(1, Math.max(0, peg + adj));
    const rnd = rand();

    if (rnd < bias) {
      path.push("L");
    } else {
      pos++;
      path.push("R");
    }
  }

  return { combinedSeed, pegMapHash, binIndex: pos, pathJson: path, pegMap };
};
