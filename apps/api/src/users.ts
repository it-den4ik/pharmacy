import { nanoid } from "nanoid";
import type { UserEntity, UserPublic } from "./types.js";
import { pool } from "./db.js";

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date | string;
  updated_at: Date | string;
};

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapRow(row: UserRow): UserEntity {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export function toPublicUser(user: UserEntity): UserPublic {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function findUserByEmail(email: string): Promise<UserEntity | null> {
  const result = await pool.query<UserRow>("SELECT * FROM users WHERE email = $1", [email]);
  const row = result.rows[0];
  return row ? mapRow(row) : null;
}

export async function findUserById(id: string): Promise<UserEntity | null> {
  const result = await pool.query<UserRow>("SELECT * FROM users WHERE id = $1", [id]);
  const row = result.rows[0];
  return row ? mapRow(row) : null;
}

export async function createUser(name: string, email: string, passwordHash: string): Promise<UserEntity> {
  const now = new Date().toISOString();
  const user: UserEntity = {
    id: nanoid(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  await pool.query(
    "INSERT INTO users (id, name, email, password_hash, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6)",
    [user.id, user.name, user.email, user.passwordHash, user.createdAt, user.updatedAt],
  );

  return user;
}
