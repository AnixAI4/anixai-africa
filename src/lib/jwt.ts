import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-key-min-32-characters-long"
);

export interface JWTPayload {
  username: string;
  iat?: number;
  exp?: number;
}

export async function generateToken(username: string): Promise<string> {
  const token = await new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(JWT_SECRET);

  return token;
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (payload && typeof payload.username === "string") {
      return {
        username: payload.username,
        iat: payload.iat,
        exp: payload.exp,
      };
    }
    return null;
  } catch (error) {
    console.log(error);
    return null;
  }
}
