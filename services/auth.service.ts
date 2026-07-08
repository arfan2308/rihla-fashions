import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, hashWithSha256, generateResetToken } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken, verifyToken } from "@/lib/auth/jwt";
import { resend } from "@/lib/resend";
import { renderPasswordResetEmail } from "@/emails/PasswordResetEmail";
import type { RegisterInput, LoginInput } from "@/schemas/auth.schema";

const LOCKOUT_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 60 * 1000; // 30 minutes
const RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000; // 1 hour
const REFRESH_TOKEN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  roleName: string;
}

// ─── Register ────────────────────────────────────────────────────────────────

export async function register(data: RegisterInput): Promise<SafeUser> {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("Email already in use");

  const customerRole = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
  if (!customerRole) throw new Error("CUSTOMER role not found — run seed first");

  const hashed = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashed,
      phone: data.phone ?? null,
      roleId: customerRole.id,
    },
    include: { role: true },
  });

  return { id: user.id, email: user.email, name: user.name, avatar: user.avatar, roleName: user.role.name };
}

// ─── Generate Tokens ─────────────────────────────────────────────────────────

async function generateTokens(user: {
  id: string;
  email: string;
  roleId: string;
  role: { name: string };
}): Promise<AuthTokens> {
  const accessToken = await signAccessToken({
    userId: user.id,
    email: user.email,
    roleId: user.roleId,
    roleName: user.role.name,
  });

  const refreshToken = await signRefreshToken(user.id);
  const refreshTokenHash = hashWithSha256(refreshToken);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash },
  });

  return { accessToken, refreshToken };
}

// ─── Login ───────────────────────────────────────────────────────────────────

export async function login(
  data: LoginInput,
  meta?: { ip?: string; userAgent?: string }
): Promise<{ tokens: AuthTokens; user: SafeUser }> {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: { role: true },
  });

  if (!user) throw new Error("Invalid email or password");

  if (!user.isActive) throw new Error("Account is deactivated");

  // Check lockout
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000);
    throw new Error(`Account locked. Try again in ${minutesLeft} minute(s)`);
  }

  const storedPassword = user.password;
  if (!storedPassword) throw new Error("This account uses Google Sign-In. Please sign in with Google.");

  const passwordValid = await verifyPassword(data.password, storedPassword);

  if (!passwordValid) {
    const newAttempts = user.failedLoginAttempts + 1;
    const shouldLock = newAttempts >= LOCKOUT_ATTEMPTS;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: newAttempts,
        lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
      },
    });

    if (shouldLock) {
      throw new Error("Too many failed attempts. Account locked for 30 minutes");
    }

    throw new Error("Invalid email or password");
  }

  // Reset failed attempts on successful login + update login history
  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      lastLoginProvider: "LOCAL",
      lastLoginIp: meta?.ip ?? null,
      lastLoginUserAgent: meta?.userAgent ?? null,
    },
  });

  const tokens = await generateTokens(user);

  return {
    tokens,
    user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar, roleName: user.role.name },
  };
}

// ─── Admin Login ─────────────────────────────────────────────────────────────

export async function adminLogin(
  data: LoginInput
): Promise<{ tokens: AuthTokens; user: SafeUser }> {
  const result = await login(data);

  if (!["ADMIN", "MANAGER"].includes(result.user.roleName)) {
    throw new Error("Access denied — admin credentials required");
  }

  return result;
}

// ─── Logout ──────────────────────────────────────────────────────────────────

export async function logout(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshTokenHash: null },
  });
}

// ─── Refresh Tokens ──────────────────────────────────────────────────────────

export async function refreshTokens(
  refreshToken: string
): Promise<{ tokens: AuthTokens; user: SafeUser }> {
  let userId: string;

  try {
    const payload = await verifyToken(refreshToken);
    userId = payload.userId;
  } catch {
    throw new Error("Invalid or expired refresh token");
  }

  const tokenHash = hashWithSha256(refreshToken);

  const user = await prisma.user.findFirst({
    where: { id: userId, refreshTokenHash: tokenHash },
    include: { role: true },
  });

  if (!user) throw new Error("Refresh token revoked or not found");
  if (!user.isActive) throw new Error("Account is deactivated");

  const tokens = await generateTokens(user);

  return {
    tokens,
    user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar, roleName: user.role.name },
  };
}

// ─── Forgot Password ─────────────────────────────────────────────────────────

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to prevent email enumeration
  if (!user || !user.isActive) return;

  const { rawToken, hashedToken } = generateResetToken();
  const expiry = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

  await prisma.user.update({
    where: { id: user.id },
    data: { resetPasswordToken: hashedToken, resetPasswordExpiry: expiry },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

  await resend.emails.send({
    from: "Rihla Fashion <noreply@rihlafashion.com>",
    to: email,
    subject: "Reset your Rihla Fashion password",
    html: renderPasswordResetEmail({ userName: user.name, resetUrl }),
  });
}

// ─── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(
  rawToken: string,
  newPassword: string
): Promise<void> {
  const hashedToken = hashWithSha256(rawToken);

  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { gt: new Date() },
    },
  });

  if (!user) throw new Error("Invalid or expired password reset token");

  const hashed = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashed,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
      refreshTokenHash: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });
}

export { REFRESH_TOKEN_COOKIE_MAX_AGE };
