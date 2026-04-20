import { messageService } from "../services/messageService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

export const listConversations = handle(async (req, res) => {
  const data = await messageService.listConversations(req.user._id);
  res.json(data);
});

export const getConversationMessages = handle(async (req, res) => {
  const data = await messageService.getMessages(req.user._id, req.params.conversationId);
  res.json(data);
});

export const startConversation = handle(async (req, res) => {
  const data = await messageService.sendMessage(req.user._id, req.body);
  res.status(201).json(data);
});

export const replyConversation = handle(async (req, res) => {
  const data = await messageService.reply(req.user._id, req.params.conversationId, req.body.body);
  res.status(201).json(data);
});
