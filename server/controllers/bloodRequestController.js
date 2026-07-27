const BloodRequest = require("../models/BloodRequest");
const Donor = require("../models/Donor");

// Patient sends blood request
const createBloodRequest = async (req, res) => {
  try {
    const {
      donorId,
      bloodGroup,
      unitsRequired,
      hospitalName,
      hospitalLocation,
      patientPhone,
      requiredDate,
      urgency,
      message,
    } = req.body;

    if (
      !donorId ||
      !bloodGroup ||
      !unitsRequired ||
      !hospitalName ||
      !hospitalLocation ||
      !patientPhone ||
      !requiredDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All required blood request fields must be provided",
      });
    }

    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found",
      });
    }

    if (!donor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This donor is currently unavailable",
      });
    }

    if (donor.bloodGroup !== bloodGroup) {
      return res.status(400).json({
        success: false,
        message: "Selected donor blood group does not match the request",
      });
    }

    const selectedDate = new Date(requiredDate);

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid required date",
      });
    }

    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        success: false,
        message: "Required date cannot be in the past",
      });
    }

    const existingRequest = await BloodRequest.findOne({
      patient: req.user._id,
      donor: donorId,
      bloodGroup,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending request with this donor",
      });
    }

    const bloodRequest = await BloodRequest.create({
      patient: req.user._id,
      donor: donorId,
      bloodGroup,
      unitsRequired,
      hospitalName,
      hospitalLocation,
      patientPhone,
      requiredDate: selectedDate,
      urgency: urgency || "urgent",
      message: message || "",
    });

    await bloodRequest.populate([
      {
        path: "patient",
        select: "name email",
      },
      {
        path: "donor",
        select:
          "bloodGroup location isAvailable isVerified totalDonations user",
        populate: {
          path: "user",
          select: "name",
        },
      },
    ]);

    return res.status(201).json({
      success: true,
      message: "Blood request sent successfully",
      bloodRequest,
    });
  } catch (error) {
    console.error("Create blood request error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid donor ID",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating blood request",
    });
  }
};

// Patient views sent blood requests
const getMyBloodRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find({
      patient: req.user._id,
    })
      .populate({
        path: "donor",
        select:
          "bloodGroup location isAvailable isVerified totalDonations phone user",
        populate: {
          path: "user",
          select: "name email",
        },
      })
      .sort({
        createdAt: -1,
      });

    const safeRequests = requests.map((request) => {
      const requestObject = request.toObject();

      if (request.status !== "accepted") {
        if (requestObject.donor) {
          delete requestObject.donor.phone;

          if (requestObject.donor.user) {
            delete requestObject.donor.user.email;
          }
        }
      }

      return requestObject;
    });

    return res.status(200).json({
      success: true,
      count: safeRequests.length,
      requests: safeRequests,
    });
  } catch (error) {
    console.error("Get patient blood requests error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching blood requests",
    });
  }
};

// Donor views incoming requests
const getIncomingRequests = async (req, res) => {
  try {
    const donorProfile = await Donor.findOne({
      user: req.user._id,
    });

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found",
      });
    }

    const requests = await BloodRequest.find({
      donor: donorProfile._id,
    })
      .populate("patient", "name email")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get donor requests error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching incoming requests",
    });
  }
};

// Donor accepts or rejects blood request
const respondToBloodRequest = async (req, res) => {
  try {
    const { status, responseMessage } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be accepted or rejected",
      });
    }

    const donorProfile = await Donor.findOne({
      user: req.user._id,
    });

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found",
      });
    }

    const bloodRequest = await BloodRequest.findOne({
      _id: req.params.id,
      donor: donorProfile._id,
    });

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found",
      });
    }

    if (bloodRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Blood request is already ${bloodRequest.status}`,
      });
    }

    bloodRequest.status = status;
    bloodRequest.responseMessage = responseMessage || "";
    bloodRequest.respondedAt = new Date();

    await bloodRequest.save();

    await bloodRequest.populate([
      {
        path: "patient",
        select: "name email",
      },
      {
        path: "donor",
        select: "bloodGroup location phone user",
        populate: {
          path: "user",
          select: "name email",
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: `Blood request ${status} successfully`,
      bloodRequest,
    });
  } catch (error) {
    console.error("Respond blood request error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid blood request ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while responding to blood request",
    });
  }
};

// Patient cancels pending request
const cancelBloodRequest = async (req, res) => {
  try {
    const bloodRequest = await BloodRequest.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found",
      });
    }

    if (bloodRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending blood requests can be cancelled",
      });
    }

    bloodRequest.status = "cancelled";
    await bloodRequest.save();

    return res.status(200).json({
      success: true,
      message: "Blood request cancelled successfully",
      bloodRequest,
    });
  } catch (error) {
    console.error("Cancel blood request error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid blood request ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling blood request",
    });
  }
};

module.exports = {
  createBloodRequest,
  getMyBloodRequests,
  getIncomingRequests,
  respondToBloodRequest,
  cancelBloodRequest,
};