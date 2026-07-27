const Donor = require("../models/Donor");

// Create or update logged-in donor profile
const saveDonorProfile = async (req, res) => {
  try {
    const {
      age,
      gender,
      bloodGroup,
      phone,
      location,
      lastDonationDate,
      isAvailable,
    } = req.body;

    if (!age || !gender || !bloodGroup || !phone || !location) {
      return res.status(400).json({
        success: false,
        message: "Age, gender, blood group, phone and location are required",
      });
    }

    const donor = await Donor.findOneAndUpdate(
      {
        user: req.user._id,
      },
      {
        $set: {
          age,
          gender,
          bloodGroup,
          phone,
          location,
          lastDonationDate: lastDonationDate || null,
          isAvailable:
            typeof isAvailable === "boolean" ? isAvailable : true,
        },
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      }
    ).populate("user", "name email role");

    return res.status(200).json({
      success: true,
      message: "Donor profile saved successfully",
      donor,
    });
  } catch (error) {
    console.error("Save donor profile error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while saving donor profile",
    });
  }
};

// Get logged-in donor profile
const getMyDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      user: req.user._id,
    }).populate("user", "name email role");

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      donor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching donor profile",
    });
  }
};

// Public donor search
const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;

    const filter = {
      isAvailable: true,
    };

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }

    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    const donors = await Donor.find(filter)
      .populate("user", "name")
      .select(
        "user age gender bloodGroup location lastDonationDate isAvailable isVerified totalDonations"
      )
      .sort({
        isVerified: -1,
        totalDonations: -1,
      });

    return res.status(200).json({
      success: true,
      count: donors.length,
      donors,
    });
  } catch (error) {
    console.error("Search donors error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while searching donors",
    });
  }
};

module.exports = {
  saveDonorProfile,
  getMyDonorProfile,
  searchDonors,
};