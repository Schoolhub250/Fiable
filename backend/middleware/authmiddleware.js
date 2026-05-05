import jwt from "jsonwebtoken";

const AuthMiddleware = (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token found" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Unauthorized access" });
  }
};

export default AuthMiddleware;
