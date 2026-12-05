import prisma from "../config/database.js";

export const getSettings = async () => {
  let settings = await prisma.storeSetting.findFirst();
  if (!settings) {
    // Neutral, empty defaults only - real store identity is entered by the
    // admin via Settings, never fabricated here.
    settings = await prisma.storeSetting.create({
      data: {
        storeName: "My Store",
      },
    });
  }
  return settings;
};

export const updateSettings = async (data) => {
  const current = await getSettings();
  const updated = await prisma.storeSetting.update({
    where: { id: current.id },
    data,
  });
  return updated;
};

export default {
  getSettings,
  updateSettings,
};
