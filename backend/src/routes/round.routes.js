const router = require("express").Router();
const crypto = require("crypto");
const Round = require("../models/Round");
const { sha256 } = require("../utils/crypto");
const { runEngine } = require("../utils/engine");

const PAYTABLE = [10, 8, 6, 4, 3, 2, 1, 2, 3, 4, 6, 8, 10];

router.post("/commit", async (_, res) => {
  const serverSeed = crypto.randomBytes(16).toString("hex");
  const nonce = crypto.randomBytes(8).toString("hex");
  const commitHex = sha256(`${serverSeed}:${nonce}`);

  const round = await Round.create({ serverSeed, nonce, commitHex });
  res.json({ roundId: round._id, commitHex, nonce });
});

router.get("/", async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 20);
  const rounds = await Round.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("_id status createdAt rows dropColumn binIndex payoutMultiplier betCents pegMapHash commitHex");
  res.json(rounds);
});

router.post("/:id/start", async (req, res) => {
  const round = await Round.findById(req.params.id);
  if (!round) return res.status(404).json({ error: "Round not found" });

  const { clientSeed, betCents, dropColumn } = req.body;
  if (typeof clientSeed !== "string")
    return res.status(400).json({ error: "clientSeed required" });
  if (!Number.isInteger(dropColumn) || dropColumn < 0 || dropColumn > 12)
    return res.status(400).json({ error: "dropColumn must be 0..12" });
  const bet = Number(betCents) || 0;
  if (bet <= 0) return res.status(400).json({ error: "betCents must be > 0" });

  const result = runEngine({
    serverSeed: round.serverSeed,
    clientSeed,
    nonce: round.nonce,
    dropColumn
  });

  const { pegMap, ...resultNoPeg } = result;

  const payoutMultiplier = PAYTABLE[resultNoPeg.binIndex] ?? 1;

  Object.assign(round, {
    clientSeed,
    betCents: bet,
    dropColumn,
    rows: 12,
    ...resultNoPeg,
    pegMap: pegMap,
    payoutMultiplier,
    status: "STARTED"
  });

  await round.save();
  res.json({ roundId: round._id, pegMapHash: resultNoPeg.pegMapHash, rows: 12, payoutMultiplier, pegMap });
});

router.post("/:id/reveal", async (req, res) => {
  const round = await Round.findById(req.params.id);
  round.status = "REVEALED";
  round.revealedAt = new Date();
  await round.save();
  res.json({
    serverSeed: round.serverSeed,
    pathJson: round.pathJson,
    binIndex: round.binIndex,
    payoutMultiplier: round.payoutMultiplier,
    betCents: round.betCents,
    commitHex: round.commitHex,
    pegMapHash: round.pegMapHash,
    clientSeed: round.clientSeed,
    nonce: round.nonce
  });
});

router.get("/:id", async (req, res) => {
  res.json(await Round.findById(req.params.id));
});

module.exports = router;
