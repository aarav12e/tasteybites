import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as engagementService from "./service.js";

export const subscribe = asyncHandler(async (req, res) => {
  const result = await engagementService.subscribeNewsletter(req.body);
  return sendSuccess(res, result, undefined, 201);
});

export const contact = asyncHandler(async (req, res) => {
  const result = await engagementService.submitContactMessage(req.body);
  return sendSuccess(res, result, undefined, 201);
});

export const listSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await engagementService.listSubscribers();
  if (req.query.format === "csv") {
    const csv = ["email,subscribedAt"]
      .concat(subscribers.map((s) => `${s.email},${new Date(s.createdAt).toISOString()}`))
      .join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="tasteiy-subscribers.csv"');
    return res.status(200).send(csv);
  }
  return sendSuccess(res, subscribers);
});

export const listContacts = asyncHandler(async (req, res) => {
  const { items, meta } = await engagementService.listContacts(
    Number(req.query.page) || 1,
    Number(req.query.limit) || 25
  );
  return sendSuccess(res, items, meta);
});

export const updateContact = asyncHandler(async (req, res) => {
  const updated = await engagementService.markContactRead(
    req.params.id,
    req.body.isRead,
    req.ip
  );
  return sendSuccess(res, updated);
});
