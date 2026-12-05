import contactMessageService from "../services/contactMessage.service.js";
import { sendSuccess } from "../utils/response.js";

export const createMessage = async (req, res, next) => {
  try {
    const message = await contactMessageService.createMessage(req.body);
    return sendSuccess(res, "Message sent successfully.", { message });
  } catch (err) {
    next(err);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const messages = await contactMessageService.getMessages();
    return sendSuccess(res, "Messages retrieved successfully.", { messages });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const message = await contactMessageService.markAsRead(req.params.id);
    return sendSuccess(res, "Message marked as read.", { message });
  } catch (err) {
    next(err);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    await contactMessageService.deleteMessage(req.params.id);
    return sendSuccess(res, "Message deleted successfully.", null);
  } catch (err) {
    next(err);
  }
};

export default {
  createMessage,
  getMessages,
  markAsRead,
  deleteMessage,
};
