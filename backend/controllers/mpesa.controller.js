import asyncHandler from 'express-async-handler';
import axios from 'axios';
import dotenv from 'dotenv';
import CommunityGroup from '../models/communityGroup.model.js';
import Contribution from '../models/contribution.model.js';

dotenv.config();

const {
  MPESA_CONSUMER_KEY,
  MPESA_CONSUMER_SECRET,
  MPESA_SHORTCODE,
  MPESA_PASSKEY,
  MPESA_CALLBACK_URL,
} = process.env;

// Function to generate a timestamp in the format YYYYMMDDHHmmss
const generateTimestamp = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
};

// Function to get M-Pesa access token
const getAccessToken = asyncHandler(async (req, res, next) => {
  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
  try {
    const response = await axios.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );
    req.mpesaAccessToken = response.data.access_token;
    next();
  } catch (error) {
    console.error('Error getting M-Pesa access token:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to get M-Pesa access token' });
  }
});

// @desc    Initiate M-Pesa STK Push for contribution
// @route   POST /api/groups/:id/contribute
// @access  Private
const initiateSTKPush = asyncHandler(async (req, res) => {
  const { amount, phoneNumber } = req.body;
  const { id: groupId } = req.params;
  const userId = req.user._id; // Assuming req.user is populated by auth middleware

  if (!amount || !phoneNumber) {
    return res.status(400).json({ message: 'Please provide amount and phone number' });
  }

  const communityGroup = await CommunityGroup.findById(groupId);
  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  const timestamp = generateTimestamp();
  const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`).toString('base64');

  try {
    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        BusinessShortCode: MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phoneNumber,
        PartyB: MPESA_SHORTCODE,
        PhoneNumber: phoneNumber,
        CallBackURL: MPESA_CALLBACK_URL,
        AccountReference: groupId, // Use group ID as account reference
        TransactionDesc: `Contribution to ${communityGroup.name}`,
      },
      {
        headers: {
          Authorization: `Bearer ${req.mpesaAccessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // Create a pending contribution record
    const contribution = await Contribution.create({
      group: groupId,
      contributor: userId,
      amount,
      transactionId: response.data.CheckoutRequestID, // Use CheckoutRequestID as initial transaction ID
      status: 'Pending',
    });

    res.status(200).json({
      message: 'STK Push initiated successfully',
      CheckoutRequestID: response.data.CheckoutRequestID,
      MerchantRequestID: response.data.MerchantRequestID,
      contributionId: contribution._id,
    });
  } catch (error) {
    console.error('Error initiating STK Push:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to initiate STK Push' });
  }
});

// @desc    M-Pesa callback URL for STK Push confirmation
// @route   POST /api/mpesa/callback
// @access  Public (M-Pesa will call this)
const mpesaCallback = asyncHandler(async (req, res) => {
  const { Body } = req.body;
  const {
    CheckoutRequestID,
    ResultCode,
    ResultDesc,
    CallbackMetadata,
  } = Body.stkCallback;

  const contribution = await Contribution.findOne({ transactionId: CheckoutRequestID });

  if (!contribution) {
    console.error('Contribution not found for CheckoutRequestID:', CheckoutRequestID);
    return res.status(404).json({ message: 'Contribution not found' });
  }

  if (ResultCode === 0) {
    // Payment successful
    const MpesaReceiptNumber = CallbackMetadata.Item.find(
      (item) => item.Name === 'MpesaReceiptNumber'
    )?.Value;
    const Amount = CallbackMetadata.Item.find((item) => item.name === 'Amount')?.Value;
    const TransactionDate = CallbackMetadata.Item.find(
      (item) => item.Name === 'TransactionDate'
    )?.Value;
    const PhoneNumber = CallbackMetadata.Item.find(
      (item) => item.Name === 'PhoneNumber'
    )?.Value;

    contribution.status = 'Completed';
    contribution.transactionId = MpesaReceiptNumber; // Update with actual MpesaReceiptNumber
    await contribution.save();

    // Update totalAmountCollected in CommunityGroup
    const communityGroup = await CommunityGroup.findById(contribution.group);
    if (communityGroup) {
      communityGroup.totalAmountCollected += Amount;
      await communityGroup.save();
    }

    console.log('M-Pesa payment successful:', {
      CheckoutRequestID,
      MpesaReceiptNumber,
      Amount,
      TransactionDate,
      PhoneNumber,
    });
    res.status(200).json({ message: 'M-Pesa callback received and processed successfully' });
  } else {
    // Payment failed or cancelled
    contribution.status = 'Failed';
    await contribution.save();
    console.error('M-Pesa payment failed:', { CheckoutRequestID, ResultCode, ResultDesc });
    res.status(200).json({ message: 'M-Pesa callback received, payment failed' });
  }
});

// @desc    Get all contributions for a specific group
// @route   GET /api/groups/:id/contributions
// @access  Private
const getGroupContributions = asyncHandler(async (req, res) => {
  const { id: groupId } = req.params;

  const communityGroup = await CommunityGroup.findById(groupId);
  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the user is either the creator or a member of the group
  const isCreatorOrMember =
    communityGroup.creator.toString() === req.user._id.toString() ||
    communityGroup.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

  if (!isCreatorOrMember) {
    return res.status(403).json({ message: 'Not authorized to view contributions for this community group' });
  }

  const contributions = await Contribution.find({ group: groupId })
    .populate('contributor', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json(contributions);
});


const downloadContributionsCSV = asyncHandler(async (req, res) => {
  const { id: groupId } = req.params;

  const communityGroup = await CommunityGroup.findById(groupId);
  if (!communityGroup) {
    return res.status(404).json({ message: 'Community group not found' });
  }

  // Check if the user is the creator of the group
  if (communityGroup.creator.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the group creator can download the contributors list' });
  }

  const contributions = await Contribution.find({ group: groupId, status: 'Completed' })
    .populate('contributor', 'name email')
    .sort({ createdAt: -1 });

  // Generate CSV content
  let csvContent = 'Name,Email,Amount,Transaction ID,Date\n';

  contributions.forEach(contribution => {
    const date = new Date(contribution.createdAt).toLocaleDateString();
    const time = new Date(contribution.createdAt).toLocaleTimeString();
    const dateTime = `${date} ${time}`;

    csvContent += `"${contribution.contributor.name}","${contribution.contributor.email}",${contribution.amount},"${contribution.transactionId}","${dateTime}"\n`;
  });

  // Set headers for CSV download
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${communityGroup.name}_contributors.csv"`);

  res.status(200).send(csvContent);
});

export {
  getAccessToken,
  initiateSTKPush,
  mpesaCallback,
  getGroupContributions,
  downloadContributionsCSV,
};
