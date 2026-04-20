import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export const messageRepository = {
  async findConversationsForUser(userId) {
    const conversations = await Conversation.find({
      $or: [{ guest: userId }, { host: userId }],
    })
      .populate("listing", "title images location")
      .sort({ lastMessageAt: -1 });

    // Add unread count for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: userId },
          readAt: null,
        });
        return { ...conv.toObject(), unreadCount };
      })
    );

    return conversationsWithUnread;
  },

  findConversationById(id) {
    return Conversation.findById(id).populate([
      { path: 'listing', select: 'title' },
      { path: 'guest', select: 'name email _id' },
      { path: 'host', select: 'name email _id' }
    ]);
  },

  async findOrCreateConversation({ listing, guest, host }) {
    let conv = await Conversation.findOne({ listing, guest });
    if (!conv) {
      conv = await Conversation.create({ listing, guest, host });
    }
    return conv;
  },

  createMessage(data) {
    return Message.create(data);
  },

  listMessages(conversationId) {
    return Message.find({ conversation: conversationId }).sort({ createdAt: 1 }).populate("sender", "name email _id");
  },

  markMessagesAsRead(conversationId, userId) {
    return Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: userId },
        readAt: null,
      },
      { readAt: new Date() }
    );
  },
};
