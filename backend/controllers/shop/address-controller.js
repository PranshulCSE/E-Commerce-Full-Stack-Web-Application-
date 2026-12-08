const mongoose = require("mongoose");
const Address = require("../../models/Address");
const { toTrimmedString } = require("../../helpers/utils");

function parseAddressPayload(body = {}) {
  const address = toTrimmedString(body.address);
  const city = toTrimmedString(body.city);
  const pincode = toTrimmedString(body.pincode);
  const phone = toTrimmedString(body.phone);
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (!address || !city || !pincode || !phone) {
    return null;
  }

  return { address, city, pincode, phone, notes };
}

const addAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const payload = parseAddressPayload(req.body);

    if (!payload) {
      return res.status(400).json({
        success: false,
        message: "Address, city, pincode, and phone are required!",
      });
    }

    const newlyCreatedAddress = new Address({
      userId,
      ...payload,
    });

    await newlyCreatedAddress.save();

    res.status(201).json({
      success: true,
      data: newlyCreatedAddress,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const fetchAllAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const addressList = await Address.find({ userId });

    res.status(200).json({
      success: true,
      data: addressList,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const editAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Valid address id is required!",
      });
    }

    const payload = parseAddressPayload(req.body);
    if (!payload) {
      return res.status(400).json({
        success: false,
        message: "Address, city, pincode, and phone are required!",
      });
    }

    const updatedAddress = await Address.findOneAndUpdate(
      {
        _id: addressId,
        userId,
      },
      payload,
      { new: true, runValidators: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      data: updatedAddress,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Valid address id is required!",
      });
    }

    const address = await Address.findOneAndDelete({ _id: addressId, userId });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

module.exports = { addAddress, editAddress, fetchAllAddress, deleteAddress };
