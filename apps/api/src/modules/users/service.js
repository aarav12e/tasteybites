import { Order } from "../../models/Order.js";
import { User } from "../../models/User.js";
import { AppError } from "../../utils/apiResponse.js";

export async function getOrCreateProfile(authUser) {
  let user = await User.findOne({ auth0Id: authUser.auth0Id });
  if (!user) {
    user = await User.create({
      auth0Id: authUser.auth0Id,
      email: authUser.email,
      name: authUser.name || authUser.email.split("@")[0],
      avatar: authUser.avatar || "",
      phone: "",
      addresses: [],
    });
  } else {
    let dirty = false;
    if (authUser.email && user.email !== authUser.email) {
      user.email = authUser.email;
      dirty = true;
    }
    if (authUser.avatar && user.avatar !== authUser.avatar) {
      user.avatar = authUser.avatar;
      dirty = true;
    }
    if (dirty) await user.save();
  }
  return user.toObject();
}

export async function updateProfile(authUser, payload) {
  const user = await User.findOne({ auth0Id: authUser.auth0Id });
  if (!user) {
    return User.create({
      auth0Id: authUser.auth0Id,
      email: authUser.email,
      name: payload.name,
      phone: payload.phone ?? "",
      avatar: authUser.avatar || "",
      addresses: [],
    }).then((doc) => doc.toObject());
  }

  user.name = payload.name;
  user.phone = payload.phone ?? "";
  await user.save();
  return user.toObject();
}

export async function addAddress(authUser, payload) {
  await getOrCreateProfile(authUser);
  const user = await User.findOne({ auth0Id: authUser.auth0Id });
  if (!user) throw new AppError("User not found", 404, "NOT_FOUND");

  const shouldBeDefault = Boolean(payload.isDefault) || user.addresses.length === 0;
  if (shouldBeDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    ...payload,
    isDefault: shouldBeDefault,
  });
  await user.save();
  return user.toObject();
}

export async function updateAddress(authUser, addressId, payload) {
  const user = await User.findOne({ auth0Id: authUser.auth0Id });
  if (!user) throw new AppError("User not found", 404, "NOT_FOUND");

  const target = user.addresses.id(addressId);
  if (!target) throw new AppError("Address not found", 404, "NOT_FOUND");

  if (payload.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  Object.assign(target, payload);
  if (!user.addresses.some((addr) => addr.isDefault) && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return user.toObject();
}

export async function deleteAddress(authUser, addressId) {
  const user = await User.findOne({ auth0Id: authUser.auth0Id });
  if (!user) throw new AppError("User not found", 404, "NOT_FOUND");

  const target = user.addresses.id(addressId);
  if (!target) throw new AppError("Address not found", 404, "NOT_FOUND");

  const wasDefault = target.isDefault;
  target.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return user.toObject();
}

export async function listUserOrders(authUser) {
  return Order.find({ "customer.email": authUser.email })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();
}
