import jwt from "jsonwebtoken";
import { JWT_SECRET } from "$env/static/private";

export function signJwt(payload: object, expiresIn = 24 * 60 * 60) {
  return jwt.sign(payload, JWT_SECRET as jwt.Secret, {
    expiresIn,
  });
}

export function verifyJwt(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}
