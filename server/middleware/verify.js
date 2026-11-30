const jwt = require("jsonwebtoken");

const verify = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "thrift-hush");

    if (decoded.type !== "registration") {
      return res.status(401).json({ message: "Invalid token." });
    }

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token." });
  }
};

module.exports = { verify };