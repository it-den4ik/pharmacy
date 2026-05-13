import { nanoid } from "nanoid";
import type { UserEntity, UserPublic } from "./types.js";
import { db } from "./db.js";

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
};

function mapRow(row: UserRow): UserEntity {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPublicUser(user: UserEntity): UserPublic {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

export function findUserByEmail(email: string): UserEntity | null {
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRow | undefined;
  return row ? mapRow(row) : null;
}

export function findUserById(id: string): UserEntity | null {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  return row ? mapRow(row) : null;
}

export function createUser(name: string, email: string, passwordHash: string): UserEntity {
  const now = new Date().toISOString();
  const user: UserEntity = {
    id: nanoid(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(
    "INSERT INTO users (id, name, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(user.id, user.name, user.email, user.passwordHash, user.createdAt, user.updatedAt);

  return user;
}
