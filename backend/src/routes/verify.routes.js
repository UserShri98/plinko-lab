const router = require("express").Router();
const { sha256 } = require("../utils/crypto");
const { runEngine } = require("../utils/engine");

router.get("/", (req, res) => {
  const { serverSeed, clientSeed, nonce, dropColumn } = req.query;
  const commitHex = sha256(`${serverSeed}:${nonce}`);

  const result = runEngine({
    serverSeed,
    clientSeed,
    nonce,
    dropColumn: Number(dropColumn)
  });

  res.json({ commitHex, ...result });
});

router.post("/", (req, res) => {
  const { serverSeed, clientSeed, nonce, dropColumn } = req.body || {};
  const commitHex = sha256(`${serverSeed}:${nonce}`);

  const result = runEngine({
    serverSeed,
    clientSeed,
    nonce,
    dropColumn: Number(dropColumn)
  });

  res.json({ commitHex, ...result });
});

module.exports = router;
