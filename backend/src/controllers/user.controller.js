import UserService from "../services/user.service.js";
import { sendSuccess } from "../utils/response.js";

export const getCustomers = async (req, res, next) => {
  try {
    const customers = await UserService.getCustomers();
    return sendSuccess(res, "Customers retrieved successfully.", { customers });
  } catch (err) {
    next(err);
  }
};

export const setCustomerBlockedStatus = async (req, res, next) => {
  try {
    const { isBlocked } = req.body;
    const customer = await UserService.setCustomerBlockedStatus(req.params.id, !!isBlocked);
    return sendSuccess(res, `Customer ${isBlocked ? "blocked" : "unblocked"} successfully.`, {
      customer,
    });
  } catch (err) {
    next(err);
  }
};

export default { getCustomers, setCustomerBlockedStatus };
