import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

export const getAddresses = async (userId) => {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
};

export const createAddress = async (userId, addressData) => {
  const existingCount = await prisma.address.count({ where: { userId } });

  // First address a customer saves automatically becomes their default.
  const shouldBeDefault = addressData.isDefault || existingCount === 0;

  return prisma.$transaction(async (tx) => {
    if (shouldBeDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return tx.address.create({
      data: {
        ...addressData,
        country: addressData.country || "India",
        userId,
        isDefault: shouldBeDefault,
      },
    });
  });
};

export const updateAddress = async (userId, addressId, addressData) => {
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) {
    throw new AppError("Address not found.", 404);
  }

  return prisma.$transaction(async (tx) => {
    if (addressData.isDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return tx.address.update({
      where: { id: addressId },
      data: addressData,
    });
  });
};

export const deleteAddress = async (userId, addressId) => {
  const existing = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!existing) {
    throw new AppError("Address not found.", 404);
  }

  await prisma.address.delete({ where: { id: addressId } });

  // If we just deleted the default address, promote another one if any remain.
  if (existing.isDefault) {
    const remaining = await prisma.address.findFirst({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });
    if (remaining) {
      await prisma.address.update({ where: { id: remaining.id }, data: { isDefault: true } });
    }
  }

  return getAddresses(userId);
};

export default { getAddresses, createAddress, updateAddress, deleteAddress };
