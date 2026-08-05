const Donor = require("../models/Donor");
const User = require("../models/User");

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

    if (
      age === undefined ||
      !gender ||
      !bloodGroup ||
      !phone?.trim() ||
      !location?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Age, gender, blood group, phone and location are required",
      });
    }

    const numericAge = Number(age);

    if (
      Number.isNaN(numericAge) ||
      numericAge < 18 ||
      numericAge > 65
    ) {
      return res.status(400).json({
        success: false,
        message: "Donor age must be between 18 and 65",
      });
    }

    const allowedGenders = [
      "male",
      "female",
      "other",
    ];

    if (!allowedGenders.includes(gender)) {
      return res.status(400).json({
        success: false,
        message: "Invalid gender",
      });
    }

    const allowedBloodGroups = [
      "A+",
      "A-",
      "B+",
      "B-",
      "AB+",
      "AB-",
      "O+",
      "O-",
    ];

    if (!allowedBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    const cleanPhone = phone.trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number must contain exactly 10 digits",
      });
    }

    let parsedLastDonationDate = null;

    if (lastDonationDate) {
      parsedLastDonationDate =
        new Date(lastDonationDate);

      if (
        Number.isNaN(
          parsedLastDonationDate.getTime()
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid last donation date",
        });
      }

      if (
        parsedLastDonationDate >
        new Date()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Last donation date cannot be in the future",
        });
      }
    }

    const loggedInUser = await User.findById(
      req.user._id
    );

    if (!loggedInUser) {
      return res.status(404).json({
        success: false,
        message: "User account not found",
      });
    }

    if (loggedInUser.role !== "donor") {
      return res.status(403).json({
        success: false,
        message:
          "Only donor accounts can create donor profiles",
      });
    }

    let donor = await Donor.findOne({
      user: req.user._id,
    });

    const donorData = {
      age: numericAge,
      gender,
      bloodGroup,
      phone: cleanPhone,
      location: location.trim(),
      lastDonationDate:
        parsedLastDonationDate,
      isAvailable:
        typeof isAvailable === "boolean"
          ? isAvailable
          : true,
    };

    if (donor) {
      donor.age = donorData.age;
      donor.gender = donorData.gender;
      donor.bloodGroup =
        donorData.bloodGroup;
      donor.phone = donorData.phone;
      donor.location =
        donorData.location;
      donor.lastDonationDate =
        donorData.lastDonationDate;
      donor.isAvailable =
        donorData.isAvailable;

      await donor.save();

      await donor.populate(
        "user",
        "name email role"
      );

      return res.status(200).json({
        success: true,
        message:
          "Donor profile updated successfully",
        donor,
      });
    }

    donor = await Donor.create({
      user: req.user._id,
      ...donorData,

      // Admin can verify later
      isVerified: false,
      totalDonations: 0,
    });

    await donor.populate(
      "user",
      "name email role"
    );

    return res.status(201).json({
      success: true,
      message:
        "Donor profile created successfully. Waiting for admin verification.",
      donor,
    });
  } catch (error) {
    console.error(
      "Save donor profile error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A donor profile already exists for this account",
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
      message:
        "Server error while saving donor profile",
    });
  }
};

// Get logged-in donor profile
const getMyDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      user: req.user._id,
    }).populate(
      "user",
      "name email role"
    );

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
    console.error(
      "Get donor profile error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching donor profile",
    });
  }
};

// Get all verified and available donors for patients
const getAvailableDonors = async (req, res) => {
  try {
    const {
      bloodGroup,
      location,
      search,
    } = req.query;

    const filter = {
      isAvailable: true,
      isVerified: true,
    };

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }

    if (location?.trim()) {
      filter.location = {
        $regex: location.trim(),
        $options: "i",
      };
    }

    let donors = await Donor.find(filter)
      .populate(
        "user",
        "name email"
      )
      .sort({
        createdAt: -1,
      });

    if (search?.trim()) {
      const keyword = search
        .trim()
        .toLowerCase();

      donors = donors.filter((donor) => {
        const name =
          donor.user?.name?.toLowerCase() ||
          "";

        const email =
          donor.user?.email?.toLowerCase() ||
          "";

        const phone =
          donor.phone?.toLowerCase() || "";

        const donorLocation =
          donor.location?.toLowerCase() ||
          "";

        const group =
          donor.bloodGroup?.toLowerCase() ||
          "";

        return (
          name.includes(keyword) ||
          email.includes(keyword) ||
          phone.includes(keyword) ||
          donorLocation.includes(keyword) ||
          group.includes(keyword)
        );
      });
    }

    return res.status(200).json({
      success: true,
      count: donors.length,
      donors,
    });
  } catch (error) {
    console.error(
      "Get available donors error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching blood donors",
    });
  }
};

// Change donor availability
const updateDonorAvailability = async (
  req,
  res
) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message:
          "isAvailable must be true or false",
      });
    }

    const donor = await Donor.findOne({
      user: req.user._id,
    });

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found",
      });
    }

    donor.isAvailable = isAvailable;

    await donor.save();

    await donor.populate(
      "user",
      "name email role"
    );

    return res.status(200).json({
      success: true,
      message: isAvailable
        ? "You are now available for blood donation"
        : "You are now unavailable for blood donation",
      donor,
    });
  } catch (error) {
    console.error(
      "Update donor availability error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating donor availability",
    });
  }
};

module.exports = {
  saveDonorProfile,
  getMyDonorProfile,
  getAvailableDonors,
  updateDonorAvailability,
};