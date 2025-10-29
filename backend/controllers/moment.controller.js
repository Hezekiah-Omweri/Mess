import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';
import { default as Moment } from '../models/moment.model.js';
import { default as Comment } from '../models/comment.model.js';
import User from '../models/user.model.js';
import Gift from '../models/gift.model.js'; // Import Gift model
import cloudinary from '../config/cloudinary.js'; // Import cloudinary config
import Report from '../models/report.model.js'; // Import the Report model

// @desc    Get a signature for direct Cloudinary upload
// @route   POST /api/moments/upload-signature
// @access  Private
export const getUploadSignature = asyncHandler(async (req, res) => {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = 'moments'; // The folder to upload to in Cloudinary

  // The signature is a SHA-1 hash of the parameters, your folder, timestamp, and your API secret.
  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp: timestamp,
      folder: folder,
    },
    process.env.CLOUDINARY_API_SECRET
  );

  res.json({
    timestamp,
    signature,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
});

// @desc    Create a new moment
// @route   POST /api/moments
// @access  Private
export const createMoment = asyncHandler(async (req, res) => {
  const { caption, hashtags } = req.body;
  const file = req.file; // After using upload.single('media'), the file is at req.file

  if (!file) {
    res.status(400);
    throw new Error('A video file is required to create a moment.');
  }

  let uploadResult;
  try {
    // Convert buffer to data URI for Cloudinary upload
    const b64 = Buffer.from(file.buffer).toString("base64");
    let dataURI = "data:" + file.mimetype + ";base64," + b64;

    uploadResult = await cloudinary.uploader.upload(dataURI, {
      resource_type: "video", // Specify resource type as video
      folder: "moments", // Optional: organize uploads in a folder
      // Add transformations if needed, e.g., for optimization
      eager: [{
        // This transformation creates a JPG thumbnail from the video
        fetch_format: "jpg",
        width: 480, // A reasonable width for a thumbnail
        crop: "fill",
        gravity: "auto",
        start_offset: "auto" // Tell Cloudinary to pick an interesting frame, not just the first one
      }],
    });
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    res.status(500);
    throw new Error("Failed to upload media.");
  }

  let moment = await Moment.create({
    creator: req.user._id,
    media: {
      url: uploadResult.secure_url,
      type: 'video', // Assuming video for now
      // Use the URL from the eager transformation we defined above.
      // Fallback to the old method if the eager transformation fails for some reason.
      thumbnailUrl: uploadResult.eager?.[0]?.secure_url || uploadResult.secure_url.replace(/\.mp4$/, '.jpg')
    },
    caption: caption,
    // Hashtags might be sent as a stringified array from the form data
    hashtags: typeof hashtags === 'string' ? JSON.parse(hashtags) : hashtags || [],
  });

  // Populate the creator details to be used in the transformation
  const populatedMoment = await Moment.findById(moment._id)
    .populate('creator', 'name avatar username verified')
      .lean(); // Use .lean() for performance since we are only reading

  // Emit real-time event for new moment
  const io = req.app.get('io');
    // Find the creator's followers to send them a notification in real-time
  const creatorWithFollowers = await User.findById(req.user._id).select('followers');
  if (creatorWithFollowers && creatorWithFollowers.followers.length > 0) {
    creatorWithFollowers.followers.forEach(followerId => {
      // The 'new moment' event is now targeted. We assume the client joins a room
      // identified by their own user ID upon login.
      io.to(followerId.toString()).emit('new moment from followed creator', populatedMoment);
    });
  }
  
  // Use the same transformation function as getAllMoments for consistency
  const transformedMoment = transformMomentForClient(populatedMoment, req.user._id);
  res.status(201).json(transformedMoment);
});

// A new, consistent helper function to transform moment data for the frontend
export const transformMomentForClient = (moment, currentUserId, giftValue = 0) => {
  return {
    _id: moment._id,
    id: moment._id,
    creator: {
      _id: moment.creator._id,
      name: moment.creator.name,
      username: moment.creator.username,
      avatar: moment.creator.avatar,
      verified: moment.creator.verified || false,
    },
    caption: moment.caption, // Use the correct 'caption' field
    hashtags: moment.hashtags,
    media: {
      ...moment.media,
      // Temporarily override the URL for the problematic moment
      thumbnailUrl: moment.media.thumbnailUrl,
      url: moment.media.url === 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759663274/Human_is_Human._jerusalema_happynewyear_positivevibes_-_dfaguimba_1080p_h264_d2a2ua.mp4'
        ? 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1761307208/Baba_-_Recalling_How_Raila_Was._We_Miss_Him_-_ASMAH_PHYLIMS_480p_h264_i0ivas.mp4'
        : moment.media.url,
    },
    isLiked: currentUserId && moment.likes ? moment.likes.some(like => like.equals(currentUserId)) : false,
    stats: {
      likes: moment.likesCount || moment.likes?.length || 0,
      comments: moment.commentsCount || 0,
      shares: moment.sharesCount || 0,
      gifts: giftValue,
    },
    products: moment.products,
    createdAt: moment.createdAt,
    pinnedCommentId: moment.pinnedCommentId,
  };
};

// @desc    Get all moments
// @route   GET /api/moments
// @access  Private
export const getAllMoments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const moments = await Moment.find({})
    .populate('creator', 'name avatar username verified') // Populate creator info
    .sort({ createdAt: -1 }) // Latest moments first
    .skip(skip)
    .limit(limit)
    .lean(); // Use .lean() for better performance

  const totalMoments = await Moment.countDocuments();
  const totalPages = Math.ceil(totalMoments / limit);

  const userId = req.user?._id;

  // Get gift totals for all moments in the current page in one query
  const momentIds = moments.map(m => m._id);
  const giftTotals = await Gift.aggregate([
    { $match: { moment: { $in: momentIds } } },
    { $group: { _id: '$moment', total: { $sum: '$value' } } }
  ]);

  // Create a map for quick lookup
  const giftTotalsMap = new Map(giftTotals.map(item => [item._id.toString(), item.total]));

  // Transform moments to include derived stats
  const momentsWithStats = moments.map(m => transformMomentForClient(m, userId, giftTotalsMap.get(m._id.toString()) || 0));

  res.json({
    moments: momentsWithStats, // Send the correctly transformed moments
    pagination: {
      currentPage: page,
      totalPages,
      totalMoments,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  });
});

// @desc    Get a single moment by ID
// @route   GET /api/moments/:id
// @access  Private
export const getMomentById = asyncHandler(async (req, res) => {
  const moment = await Moment.findById(req.params.id).populate('creator', 'name avatar username').lean();
  const userId = req.user?._id;

  // Calculate total gifts for this single moment
  const giftsAggregation = await Gift.aggregate([
    { $match: { moment: moment._id } },
    {
      $group: {
        _id: '$moment',
        total: { $sum: '$value' }
      }
    }
  ]);
  const giftsReceived = giftsAggregation.length > 0 ? giftsAggregation[0].total : 0;

  if (moment) {
    const momentWithStats = transformMomentForClient(moment, userId, giftsReceived);
    res.json(momentWithStats);
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Get all content reports (Admin only)
// @route   GET /api/admin/reports
// @access  Private/Admin
export const getReports = asyncHandler(async (req, res) => {
  // This is an admin-only route, so we don't need to check req.user.role here
  // as it will be handled by the auth middleware in the route definition.
  const reports = await Report.find({})
    .populate({
      path: 'moment',
      select: 'caption creator',
      populate: {
        path: 'creator',
        select: 'name avatar',
      },
    })
    .populate('reporter', 'name')
    .sort({ createdAt: -1 });

  res.json(reports);
});

// @desc    Get moments for a discovery feed (randomized)
// @route   GET /api/moments/discover
// @access  Private (to know which user is making the request)
export const getDiscoverMoments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Using .find() is more efficient for simple pagination than $sample for a discover feed.
  // For a true "For You" page, a more complex algorithm would be needed, but this is stable.
  const moments = await Moment.find({})
    .populate('creator', 'name avatar username verified')
    .sort({ createdAt: -1 }) // Or use some other logic for discovery
    .skip(skip)
    .limit(limit)
    .lean();

  console.log('Fetched moments:', moments.length); // Add logging
  console.log('First moment (if any):', moments[0]); // Add logging

  // The old implementation with aggregate was inefficient for pagination.
  // It would create a new random sample on each "page" load, leading to duplicates.

  const totalMoments = await Moment.countDocuments();
  console.log('Total moments in DB:', totalMoments); // Add logging
  const totalPages = Math.ceil(totalMoments / limit);
  const userId = req.user?._id;

  // Get gift totals for all moments in the current page in one query
  const momentIds = moments.map(m => m._id);
  const giftTotals = await Gift.aggregate([
    { $match: { moment: { $in: momentIds } } },
    { $group: { _id: '$moment', total: { $sum: '$value' } } }
  ]);

  // Create a map for quick lookup
  const giftTotalsMap = new Map(giftTotals.map(item => [item._id.toString(), item.total]));

  // Transform moments to include derived stats
  const momentsWithStats = moments.map(m => transformMomentForClient(m, userId, giftTotalsMap.get(m._id.toString()) || 0));

  res.json({
    moments: momentsWithStats, // Send the correctly transformed moments
    pagination: {
      currentPage: page,
      totalPages,
      hasNext: page < totalPages,
    },
  });
});

// @desc    Update a moment (e.g., content, hashtags)
// @route   PUT /api/moments/:id
// @access  Private (only creator can update)
export const updateMoment = asyncHandler(async (req, res) => {
  const { caption, hashtags } = req.body;

  const moment = await Moment.findById(req.params.id);

  if (moment) {
    if (moment.creator.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to update this moment');
    }

    moment.caption = caption;
    moment.hashtags = hashtags ? JSON.parse(hashtags) : moment.hashtags;

    const updatedMoment = await moment.save();
    res.json(updatedMoment);
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Delete a moment
// @route   DELETE /api/moments/:id
// @access  Private (only creator can delete)
export const deleteMoment = asyncHandler(async (req, res) => {
  const moment = await Moment.findById(req.params.id);

  if (moment) {
    if (moment.creator.toString() !== req.user._id.toString()) { // This was a bug, should be creator
      res.status(401);
      throw new Error('Not authorized to delete this moment');
    }

    // Before deleting the moment, delete all associated comments.
    // This is a crucial cleanup step to prevent orphaned data.
    await Comment.deleteMany({ moment: moment._id });

    await moment.deleteOne();
    res.json({ message: 'Moment removed' });
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Like a moment
// @route   PUT /api/moments/:id/like
// @access  Private
export const likeMoment = asyncHandler(async (req, res) => {
  const momentId = req.params.id;
  const userId = req.user._id;

  // Find the moment first to check if it exists and who liked it
  const moment = await Moment.findById(momentId).select('likes likesCount');

  if (!moment) {
    res.status(404);
    throw new Error('Moment not found');
  }

  const alreadyLiked = moment.likes.some(like => like.equals(userId));

  const updateOperation = alreadyLiked
    ? { $pull: { likes: userId }, $inc: { likesCount: -1 } } // Unlike
    : { $addToSet: { likes: userId }, $inc: { likesCount: 1 } }; // Like

  // Perform the atomic update
  const updatedMoment = await Moment.findByIdAndUpdate(momentId, updateOperation, { new: true });

  res.json({
    message: `Moment ${alreadyLiked ? 'unliked' : 'liked'}`,
    likesCount: updatedMoment.likesCount,
  });
});

// @desc    Get comments for a moment
// @route   GET /api/moments/:id/comments
// @access  Private
export const getCommentsForMoment = asyncHandler(async (req, res) => {
  const momentId = req.params.id;
  const userId = req.user?._id;

  const moment = await Moment.findById(momentId);

  if (moment) {
    const comments = await Comment.find({ moment: momentId })
      .populate('commenter', 'name avatar')
      .populate('parent', 'commenter content') // Populate parent comment details
      .populate('likes', 'name') // Populate the likes array
      .sort({ createdAt: 'asc' });

    // Transform comments to include isLiked status
    const transformedComments = comments.map(comment => {
      const commentObject = comment.toObject();
      commentObject.isLiked = userId ? (comment.likes || []).some(like => like._id.equals(userId)) : false;
      return commentObject;
    });

    res.json(transformedComments);
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Add a comment to a moment
// @route   POST /api/moments/:id/comment
// @access  Private
export const addCommentToMoment = asyncHandler(async (req, res) => {
  const { text, parentId } = req.body;
  const momentId = req.params.id;

  if (!text || text.trim() === '') {
    res.status(400);
    throw new Error('Comment content is required');
  }

  const moment = await Moment.findById(momentId);

  if (moment) {
    const commentData = {
      commenter: req.user._id,
      moment: momentId,
      content: text,
    };

    // If a parentId is provided, add it to the new comment
    if (parentId) {
      commentData.parent = parentId;
    }

    let comment = await Comment.create(commentData);

    // Populate the commenter details before sending the response
    // This ensures the frontend receives the same structure as when fetching comments
    comment = await comment.populate('commenter', 'name avatar');

    // Atomically increment the commentsCount on the moment
    await Moment.findByIdAndUpdate(momentId, { $inc: { commentsCount: 1 } });

    // Convert to a plain object to add the 'likes' property if it's missing
    const commentObject = comment.toObject();
    commentObject.likes = commentObject.likes || [];

    // Fetch the full moment to transform and send with the event
    const fullMoment = await Moment.findById(momentId).populate('creator', 'name avatar username verified').lean();

    // Emit real-time comment update
    const io = req.app.get('io');
    io.emit('moment commented', {
      momentId: req.params.id,
      commentsCount: (moment.commentsCount || 0) + 1,
      comment,
      moment: transformMomentForClient(fullMoment, req.user?._id)
    });

    res.status(201).json(commentObject);
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Like or unlike a comment
// @route   PUT /api/comments/:id/like
// @access  Private
export const likeComment = asyncHandler(async (req, res) => {
  const commentId = req.params.id;
  const userId = req.user._id;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const alreadyLiked = comment.likes.includes(userId);

  const updateOperation = alreadyLiked
    ? { $pull: { likes: userId } }
    : { $addToSet: { likes: userId } };

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    updateOperation,
    { new: true }
  );

  if (!updatedComment) {
    res.status(404);
    throw new Error('Comment not found during update');
  }

  // You could emit a socket event here if you want real-time like updates for others

  res.json({
    message: `Comment ${alreadyLiked ? 'unliked' : 'liked'}`,
    likesCount: updatedComment.likes.length,
  });
});

// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Private
export const updateComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const commentId = req.params.id;
  const userId = req.user._id;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  // Authorization: Only the commenter can edit their comment.
  if (comment.commenter.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('User not authorized to update this comment');
  }

  comment.content = content;
  const updatedComment = await comment.save();

  // Emit a real-time event so other users see the update
  const io = req.app.get('io');
  io.to(comment.moment.toString()).emit('comment updated', {
    comment: updatedComment.populate('commenter', 'name avatar'),
  });

  res.json(await updatedComment.populate('commenter', 'name avatar'));
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = asyncHandler(async (req, res) => {
  const commentId = req.params.id;
  const userId = req.user._id;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const moment = await Moment.findById(comment.moment);

  // Authorization: Only the commenter OR the moment creator can delete a comment.
  if (comment.commenter.toString() !== userId.toString() && moment?.creator.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('User not authorized to delete this comment');
  }

  await comment.deleteOne();

  // Emit a real-time event so other users see the deletion
  const io = req.app.get('io');
  io.to(moment._id.toString()).emit('comment deleted', {
    commentId: commentId,
  });

  res.json({ message: 'Comment deleted successfully', commentId: commentId });
});

// @desc    Pin a comment on a moment
// @route   PUT /api/moments/:id/pin-comment
// @access  Private (only creator can pin)
export const pinCommentOnMoment = asyncHandler(async (req, res) => {
  const { commentId } = req.body;
  const momentId = req.params.id;

  const moment = await Moment.findById(momentId);

  if (!moment) {
    res.status(404);
    throw new Error('Moment not found');
  }

  // Authorization: Only the creator of the moment can pin a comment.
  if (moment.creator.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to pin a comment on this moment');
  }

  // If the provided commentId is already pinned, unpin it. Otherwise, pin it.
  if (moment.pinnedCommentId && moment.pinnedCommentId.toString() === commentId) {
    moment.pinnedCommentId = null; // Unpin
  } else {
    moment.pinnedCommentId = commentId; // Pin
  }

  await moment.save();

  res.json({ message: 'Comment pin status updated successfully', pinnedCommentId: moment.pinnedCommentId });
});

// @desc    Send a gift to a moment creator
// @route   POST /api/moments/:id/gift
// @access  Private
export const sendGiftToMomentCreator = asyncHandler(async (req, res) => {
  const { giftType, value } = req.body;
  const momentId = req.params.id;

  if (!giftType || !value) {
    res.status(400);
    throw new Error('Gift type and value are required');
  }

  const moment = await Moment.findById(momentId).populate('creator');

  if (moment) {
    // In a real app, you'd deduct value from sender's wallet and add to receiver's
    // For now, just increment giftsReceived on the moment and creator's balance (if applicable)
    // Optionally update creator's balance (assuming User model has a balance field)
    const creatorUser = await User.findById(moment.creator._id);
    if (creatorUser) {
      creatorUser.balance = (creatorUser.balance || 0) + value; // Add to creator's balance

      // Create a record of the gift
      await Gift.create({
        sender: req.user._id,
        receiver: creatorUser._id,
        creator: creatorUser._id, // Redundant but matches schema
        moment: momentId,
        giftType,
        value,
      });

      await creatorUser.save();
    }

    // Calculate the total gifts received for this moment after the new gift
    const totalGiftsAggregation = await Gift.aggregate([
      { $match: { moment: new mongoose.Types.ObjectId(momentId) } },
      { $group: { _id: '$moment', total: { $sum: '$value' } } }
    ]);
    const totalGiftsReceived = totalGiftsAggregation.length > 0 ? totalGiftsAggregation[0].total : 0;

    // Emit real-time gift update
    const io = req.app.get('io');
    io.emit('moment gifted', { momentId: req.params.id, giftsReceived: totalGiftsReceived, giftType, value });

    // No need to save the moment if only giftsReceived was changed, as it's now derived.
    // If other moment fields were updated, moment.save() would still be necessary.
    // For now, we remove it as giftsReceived is the only field we were touching here.

    res.json({ message: `Gift of ${value} ${giftType} sent!`, giftsReceived: totalGiftsReceived });
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});


// @desc    Get total gift amounts for a creator
// @route   GET /api/moments/creator/:id/gifts/total
// @access  Private (creator or admin)
export const getCreatorGiftTotals = asyncHandler(async (req, res) => {
  const creatorId = req.params.id;

  // Authorization check: Only the creator or an admin can view totals.
  if (req.user.role !== 'admin' && req.user._id.toString() !== creatorId) {
    res.status(403);
    throw new Error('Not authorized to view these earnings.');
  }

  const totalGifts = await Gift.aggregate([
    { $match: { creator: new mongoose.Types.ObjectId(creatorId) } },
    { $group: { _id: null, total: { $sum: "$value" } } }
  ]);

  res.json({ totalGifts: totalGifts.length > 0 ? totalGifts[0].total : 0 });
});

// @desc    Get a list of all gifts received by a creator
// @route   GET /api/moments/creator/:id/gifts
// @access  Private (creator or admin)
export const getCreatorGifts = asyncHandler(async (req, res) => {
  const creatorId = req.params.id;

  // Authorization check: Only the creator or an admin can view gift lists.
  if (req.user.role !== 'admin' && req.user._id.toString() !== creatorId) {
    res.status(403);
    throw new Error('Not authorized to view this gift history.');
  }

  const gifts = await Gift.find({ creator: creatorId })
    .populate('sender', 'name avatar')
    .populate('moment', 'caption media.url')
    .sort({ createdAt: -1 });

  res.json(gifts);
});



// @desc    Add a product to a moment
// @route   POST /api/moments/:id/product
// @access  Private (only creator can add product)
export const addProductToMoment = asyncHandler(async (req, res) => {
  const { name, description, price } = req.body; // These are correct
  const file = req.file; // File uploaded by multer

  if (!file || !name || !price) {
    res.status(400);
    throw new Error('Please provide a product image, name, and price');
  }

  const moment = await Moment.findById(req.params.id);

  if (moment) {
    if (moment.creator.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to add product to this moment');
    }

    let imageUrl;
    try {
      // Upload image to Cloudinary
      const b64 = Buffer.from(file.buffer).toString("base64");
      let dataURI = "data:" + file.mimetype + ";base64," + b64;
      const cloudinaryResponse = await cloudinary.uploader.upload(dataURI, {
        resource_type: 'image',
        folder: 'products',
        quality: 'auto:low',
        width: 800,
        height: 800,
        crop: 'fill',
        gravity: 'auto',
      });
      imageUrl = cloudinaryResponse.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      res.status(500);
      throw new Error('Failed to upload product image to Cloudinary');
    }

    const newProduct = {
      name,
      description: description || '',
      price: parseFloat(price),
      image: imageUrl,
    };

    moment.products.push(newProduct);
    await moment.save();

    res.status(201).json({ message: 'Product added successfully', product: newProduct });
  } else {
    res.status(404);
    throw new Error('Moment not found');
  }
});

// @desc    Report a moment
// @route   POST /api/moments/:id/report
// @access  Private
export const reportMoment = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const momentId = req.params.id;
  const reporterId = req.user._id;

  const moment = await Moment.findById(momentId);
  if (!moment) {
    res.status(404);
    throw new Error('Moment not found');
  }

  const newReport = await Report.create({
    moment: momentId,
    reporter: reporterId,
    reason,
  });

  console.log(`New report submitted for moment ${momentId} by user ${reporterId}. Reason: ${reason}`);

  // Emit real-time event for new report
  const io = req.app.get('io');
  io.emit('new report', newReport);

  res.status(201).json({ message: 'Moment reported successfully.', report: newReport });
});

// @desc    Resolve a content report (Admin only)
// @route   PUT /api/admin/reports/:id/resolve
// @access  Private/Admin
export const resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);

  if (report) {
    report.status = 'resolved';
    await report.save();
    res.json({ message: 'Report marked as resolved.' });
  } else {
    res.status(404);
    throw new Error('Report not found');
  }
});


// @desc    Get moments by creator ID
// @route   GET /api/moments/creator/:id
// @access  Private
export const getMomentsByCreator = asyncHandler(async (req, res) => {
  const creatorId = req.params.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const moments = await Moment.find({ creator: creatorId })
    .populate('creator', 'name avatar username')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalMoments = await Moment.countDocuments({ creator: creatorId });
  const totalPages = Math.ceil(totalMoments / limit);

  const userId = req.user?._id;

  const momentIds = moments.map(m => m._id);
  const giftTotals = await Gift.aggregate([
    { $match: { moment: { $in: momentIds } } },
    {
      $group: {
        _id: '$moment',
        total: { $sum: '$value' }
      }
    }
  ]);

  const giftTotalsMap = new Map(giftTotals.map(item => [item._id.toString(), item.total]));

  const momentsWithStats = moments.map(m => transformMomentForClient(m.toObject(), userId, giftTotalsMap.get(m._id.toString()) || 0));

  res.json({
    moments: momentsWithStats,
    pagination: {
      currentPage: page,
      totalPages,
      hasNext: page < totalPages,
    },
  });
});
