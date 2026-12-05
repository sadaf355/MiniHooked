import { sendSuccess } from "../utils/response.js";
import * as ReturnService from "../services/return.service.js";
export const getReturns = async (req, res, next) => {
  try {
    return sendSuccess(res, "Order issues retrieved.", {
      returns: await ReturnService.listReturns(),
    });
  } catch (err) {
    next(err);
  }
};
export const createReturn = async (req, res, next) => {
  try {
    return sendSuccess(
      res,
      "Order issue reported.",
      {
        returnRequest: await ReturnService.createReturnRequest(
          req.params.id,
          req.user.id,
          req.body,
        ),
      },
      201,
    );
  } catch (err) {
    next(err);
  }
};
export const approveReturn = async (req, res, next) => {
  try {
    return sendSuccess(res, "Order issue resolved.", {
      returnRequest: await ReturnService.updateReturn(
        req.params.id,
        "APPROVED",
        req.body?.adminNotes,
      ),
    });
  } catch (err) {
    next(err);
  }
};
export const rejectReturn = async (req, res, next) => {
  try {
    return sendSuccess(res, "Order issue closed.", {
      returnRequest: await ReturnService.updateReturn(
        req.params.id,
        "REJECTED",
        req.body?.adminNotes,
      ),
    });
  } catch (err) {
    next(err);
  }
};
