import settingsService from "../services/settings.service.js";
import { sendSuccess } from "../utils/response.js";

export const getSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getSettings();
    return sendSuccess(res, "Store settings retrieved successfully.", { settings });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.updateSettings(req.body);
    return sendSuccess(res, "Store settings updated successfully.", { settings });
  } catch (err) {
    next(err);
  }
};

export default {
  getSettings,
  updateSettings,
};
