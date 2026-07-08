import { prisma } from "@/lib/prisma";
import type { AddressInput, UpdateAddressInput } from "@/schemas/address.schema";

const addressSelect = {
  id: true,
  label: true,
  name: true,
  phone: true,
  line1: true,
  line2: true,
  city: true,
  state: true,
  pincode: true,
  country: true,
  isDefault: true,
  createdAt: true,
  updatedAt: true,
};

export async function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    select: addressSelect,
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function getAddress(userId: string, id: string) {
  const address = await prisma.address.findUnique({ where: { id }, select: { ...addressSelect, userId: true } });
  if (!address || address.userId !== userId) {
    throw Object.assign(new Error("Address not found"), { code: "NOT_FOUND" });
  }
  return address;
}

export async function createAddress(userId: string, input: AddressInput) {
  const count = await prisma.address.count({ where: { userId } });

  return prisma.$transaction(async (tx) => {
    if (input.isDefault || count === 0) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    return tx.address.create({
      data: {
        userId,
        label: input.label,
        name: input.name,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        country: input.country ?? "India",
        isDefault: input.isDefault ?? count === 0,
      },
      select: addressSelect,
    });
  });
}

export async function updateAddress(userId: string, id: string, input: UpdateAddressInput) {
  await getAddress(userId, id);

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    return tx.address.update({
      where: { id },
      data: {
        ...(input.label !== undefined && { label: input.label }),
        ...(input.name !== undefined && { name: input.name }),
        ...(input.phone !== undefined && { phone: input.phone }),
        ...(input.line1 !== undefined && { line1: input.line1 }),
        ...(input.line2 !== undefined && { line2: input.line2 }),
        ...(input.city !== undefined && { city: input.city }),
        ...(input.state !== undefined && { state: input.state }),
        ...(input.pincode !== undefined && { pincode: input.pincode }),
        ...(input.country !== undefined && { country: input.country }),
        ...(input.isDefault !== undefined && { isDefault: input.isDefault }),
      },
      select: addressSelect,
    });
  });
}

export async function deleteAddress(userId: string, id: string) {
  const address = await getAddress(userId, id);

  await prisma.address.delete({ where: { id } });

  if (address.isDefault) {
    const next = await prisma.address.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    if (next) {
      await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  }
}

export async function setDefault(userId: string, id: string) {
  await getAddress(userId, id);
  return prisma.$transaction(async (tx) => {
    await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    return tx.address.update({ where: { id }, data: { isDefault: true }, select: addressSelect });
  });
}
