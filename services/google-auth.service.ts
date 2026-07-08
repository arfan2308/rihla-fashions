import { OAuth2Client } from "google-auth-library";
import { prisma } from "@/lib/prisma";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { hashWithSha256 } from "@/lib/auth/password";
import type { SafeUser, AuthTokens } from "@/services/auth.service";

interface GoogleTokenPayload {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  locale?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

let _client: OAuth2Client | null = null;

function getGoogleClient(): OAuth2Client {
  if (!_client) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) throw new Error("GOOGLE_CLIENT_ID is not configured");
    _client = new OAuth2Client(clientId);
  }
  return _client;
}

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleTokenPayload> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error("GOOGLE_CLIENT_ID is not configured");

  const client = getGoogleClient();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: clientId,
  });
  const payload = ticket.getPayload();
  if (!payload) throw new Error("Invalid Google ID token: no payload");
  if (!payload.sub) throw new Error("Invalid Google ID token: missing subject");
  if (!payload.email) throw new Error("Invalid Google ID token: missing email");

  return payload as GoogleTokenPayload;
}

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

export async function googleLogin(
  idToken: string,
  meta?: { ip?: string; userAgent?: string }
): Promise<{ tokens: AuthTokens; user: SafeUser }> {
  const payload = await verifyGoogleIdToken(idToken);

  // Check if a user with this googleId already exists
  let user = await prisma.user.findUnique({
    where: { googleId: payload.sub },
    include: { role: true },
  });

  if (user) {
    // Existing Google user — update profile + login history
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: payload.name || user.name,
        firstName: payload.given_name ?? user.firstName,
        lastName: payload.family_name ?? user.lastName,
        avatar: payload.picture ?? user.avatar,
        emailVerified: payload.email_verified ?? user.emailVerified,
        locale: payload.locale ?? user.locale,
        lastLoginAt: new Date(),
        lastLoginProvider: "GOOGLE",
        lastLoginIp: meta?.ip ?? null,
        lastLoginUserAgent: meta?.userAgent ?? null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      include: { role: true },
    });
  } else {
    // Check if a user with this email already exists (link accounts)
    const existingByEmail = await prisma.user.findUnique({
      where: { email: payload.email },
      include: { role: true },
    });

    if (existingByEmail) {
      if (!existingByEmail.isActive) throw new Error("Account is deactivated");

      // Link Google account to existing email user
      user = await prisma.user.update({
        where: { id: existingByEmail.id },
        data: {
          googleId: payload.sub,
          provider: "GOOGLE",
          name: payload.name || existingByEmail.name,
          firstName: payload.given_name ?? existingByEmail.firstName,
          lastName: payload.family_name ?? existingByEmail.lastName,
          avatar: payload.picture ?? existingByEmail.avatar,
          emailVerified: payload.email_verified ?? existingByEmail.emailVerified,
          locale: payload.locale ?? existingByEmail.locale,
          lastLoginAt: new Date(),
          lastLoginProvider: "GOOGLE",
          lastLoginIp: meta?.ip ?? null,
          lastLoginUserAgent: meta?.userAgent ?? null,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
        include: { role: true },
      });
    } else {
      // First-time Google user — create new CUSTOMER account
      const customerRole = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
      if (!customerRole) throw new Error("CUSTOMER role not found — run seed first");

      user = await prisma.user.create({
        data: {
          email: payload.email,
          name: payload.name,
          firstName: payload.given_name ?? null,
          lastName: payload.family_name ?? null,
          googleId: payload.sub,
          provider: "GOOGLE",
          avatar: payload.picture ?? null,
          emailVerified: payload.email_verified ?? false,
          locale: payload.locale ?? null,
          roleId: customerRole.id,
          lastLoginAt: new Date(),
          lastLoginProvider: "GOOGLE",
          lastLoginIp: meta?.ip ?? null,
          lastLoginUserAgent: meta?.userAgent ?? null,
        },
        include: { role: true },
      });
    }
  }

  if (!user.isActive) throw new Error("Account is deactivated");

  const tokens = await generateTokens(user);

  return {
    tokens,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      roleName: user.role.name,
    },
  };
}
