import { secret } from "encore.dev/config";
import * as crypto from "crypto";

// The encryption key for storing sensitive data like API tokens.
// It must be a 64-character hex-encoded string (32 bytes).
// TODO: Set this in the Leap UI under the Infrastructure tab.
const encryptionKey = secret("EncryptionKey");

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

// Encrypts a string using AES-256-GCM.
export function encrypt(text: string): string {
  const key = Buffer.from(encryptionKey(), "hex");
  if (key.length !== 32) {
    throw new Error("Invalid encryption key length. Must be 32 bytes (64 hex characters).");
  }
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]).toString("hex");
}

// Decrypts a string using AES-256-GCM.
export function decrypt(encryptedText: string): string {
  const key = Buffer.from(encryptionKey(), "hex");
  if (key.length !== 32) {
    throw new Error("Invalid encryption key length. Must be 32 bytes (64 hex characters).");
  }
  const data = Buffer.from(encryptedText, "hex");
  const iv = data.slice(0, IV_LENGTH);
  const authTag = data.slice(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = data.slice(IV_LENGTH + AUTH_TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString("utf8");
}
