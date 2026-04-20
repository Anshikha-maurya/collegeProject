import Property from "../models/Property.js";
import Conversation from "../models/Conversation.js";
import { messageRepository } from "../repositories/messageRepository.js";

export const messageService = {
  async listConversations(userId) {
    return messageRepository.findConversationsForUser(userId);
  },

  async getMessages(userId, conversationId) {
    const conv = await messageRepository.findConversationById(conversationId);
    if (!conv) {
      const err = new Error("Conversation not found");
      err.statusCode = 404;
      throw err;
    }
    const guestId = conv.guest?._id || conv.guest;
    const hostId = conv.host?._id || conv.host;
    const ok =
      guestId.toString() === userId.toString() || hostId.toString() === userId.toString();
    if (!ok) {
      const err = new Error("Not allowed");
      err.statusCode = 403;
      throw err;
    }
    // Mark all incoming messages as read
    await messageRepository.markMessagesAsRead(conversationId, userId);
    return messageRepository.listMessages(conversationId);
  },

  async sendMessage(senderId, { listingId, body }) {
    if (!body?.trim()) {
      const err = new Error("Message body is required");
      err.statusCode = 400;
      throw err;
    }
    const listing = await Property.findById(listingId);
    if (!listing) {
      const err = new Error("Listing not found");
      err.statusCode = 404;
      throw err;
    }
    const hostId = listing.host;
    if (senderId.toString() === hostId.toString()) {
      const err = new Error("Hosts must reply from an existing guest thread");
      err.statusCode = 400;
      throw err;
    }

    const conv = await messageRepository.findOrCreateConversation({
      listing: listingId,
      guest: senderId,
      host: hostId,
    });

    const msg = await messageRepository.createMessage({
      conversation: conv._id,
      sender: senderId,
      body: body.trim(),
    });

    conv.lastMessageAt = new Date();
    await conv.save();

    return { conversationId: conv._id, message: msg };
  },

  async reply(userId, conversationId, body) {
    if (!body?.trim()) {
      const err = new Error("Message body is required");
      err.statusCode = 400;
      throw err;
    }
    const conv = await Conversation.findById(conversationId);
    if (!conv) {
      const err = new Error("Conversation not found");
      err.statusCode = 404;
      throw err;
    }
    const guestId = conv.guest?._id || conv.guest;
    const hostId = conv.host?._id || conv.host;
    if (guestId.toString() !== userId.toString() && hostId.toString() !== userId.toString()) {
      const err = new Error("Not allowed");
      err.statusCode = 403;
      throw err;
    }
    const msg = await messageRepository.createMessage({
      conversation: conv._id,
      sender: userId,
      body: body.trim(),
    });
    conv.lastMessageAt = new Date();
    await conv.save();
    return msg;
  },
};
