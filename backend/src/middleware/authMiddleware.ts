import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AuthRequest extends Request {
  userId?: string;
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }
    //console.log("Authorization header:", req.headers.authorization);
    //console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET);
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as { userId: string };

    req.userId = decoded.userId; 

    next();

  } 
  catch (error) {
    //console.log("JWT verification error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
};

export default authMiddleware;




/*
1. Reads Authorization header
2. Extracts token
3. Verifies JWT
4. Adds userId to request
5. Allows request to continue



In Express.js:
    A request doesn’t go directly to your controller.
    It flows like this:
        Request → Middleware → Middleware → Controller → Response
*/