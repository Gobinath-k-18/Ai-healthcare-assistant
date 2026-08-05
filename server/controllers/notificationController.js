const Notification = require("../models/Notification");

// Get logged-in user's notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    })
      .sort({
        createdAt: -1,
      })
      .limit(50);

    const unreadCount =
      await Notification.countDocuments({
        user: req.user._id,
        isRead: false,
      });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error(
      "Get notifications error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching notifications",
    });
  }
};

// Mark one notification as read
const markNotificationAsRead = async (
  req,
  res
) => {
  try {
    const notification =
      await Notification.findOne({
        _id: req.params.id,
        user: req.user._id,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    notification.isRead = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      message:
        "Notification marked as read",
      notification,
    });
  } catch (error) {
    console.error(
      "Mark notification read error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message:
          "Invalid notification ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating notification",
    });
  }
};

// Mark all notifications as read
const markAllNotificationsAsRead = async (
  req,
  res
) => {
  try {
    await Notification.updateMany(
      {
        user: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "All notifications marked as read",
    });
  } catch (error) {
    console.error(
      "Mark all notifications error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating notifications",
    });
  }
};

// Delete one notification
const deleteNotification = async (
  req,
  res
) => {
  try {
    const notification =
      await Notification.findOneAndDelete({
        _id: req.params.id,
        user: req.user._id,
      });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Notification deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete notification error:",
      error.message
    );

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message:
          "Invalid notification ID",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting notification",
    });
  }
};

// Delete all notifications
const deleteAllNotifications = async (
  req,
  res
) => {
  try {
    await Notification.deleteMany({
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message:
        "All notifications deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete all notifications error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while deleting notifications",
    });
  }
};

module.exports = {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
};