import CustomOrderService from "../services/customOrder.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get custom order requests (customer or admin lists)
 */
export const getCustomRequests = async (req, res, next) => {
  try {
    const userId = req.user.role === "ADMIN" ? null : req.user.id;
    const result = await CustomOrderService.getCustomRequests(req.query, userId);
    return sendSuccess(res, "Custom order requests retrieved successfully.", result);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Create a custom stitch request
 */
export const addCustomRequest = async (req, res, next) => {
  try {
    const request = await CustomOrderService.addCustomRequest(req.user.id, req.body);
    return sendSuccess(res, "Custom request submitted successfully.", { request }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Quote price & completion estimation (ADMIN only)
 */
export const updateCustomRequestStatus = async (req, res, next) => {
  try {
    const request = await CustomOrderService.updateCustomRequestStatus(req.params.id, req.body);
    return sendSuccess(res, "Custom request status updated.", { request });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Customer approves or rejects price quote
 */
export const customerApproval = async (req, res, next) => {
  try {
    const { approved } = req.body;
    const request = await CustomOrderService.customerApproval(req.params.id, req.user.id, approved);
    return sendSuccess(res, "Quote choice updated successfully.", { request });
  } catch (err) {
    next(err);
  }
};

export default {
  getCustomRequests,
  addCustomRequest,
  updateCustomRequestStatus,
  customerApproval,
};
