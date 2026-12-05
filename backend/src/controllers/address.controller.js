import AddressService from "../services/address.service.js";
import { sendSuccess } from "../utils/response.js";

export const getAddresses = async (req, res, next) => {
  try {
    const addresses = await AddressService.getAddresses(req.user.id);
    return sendSuccess(res, "Addresses retrieved successfully.", { addresses });
  } catch (err) {
    next(err);
  }
};

export const createAddress = async (req, res, next) => {
  try {
    const address = await AddressService.createAddress(req.user.id, req.body);
    return sendSuccess(res, "Address saved successfully.", { address }, 201);
  } catch (err) {
    next(err);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    const address = await AddressService.updateAddress(req.user.id, req.params.id, req.body);
    return sendSuccess(res, "Address updated successfully.", { address });
  } catch (err) {
    next(err);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const addresses = await AddressService.deleteAddress(req.user.id, req.params.id);
    return sendSuccess(res, "Address deleted successfully.", { addresses });
  } catch (err) {
    next(err);
  }
};

export default { getAddresses, createAddress, updateAddress, deleteAddress };
