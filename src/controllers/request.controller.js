const ChangeRequest = require("../models/changeRequest.model");
const User = require("../models/user.model");

// User creates a change request
exports.createChangeRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const requestedChanges = req.body;

    const request = await ChangeRequest.create({
      userId,
      requestedChanges,
    });

    res.json({
      success: true,
      message: "Your request is sent for admin approval.",
      request,
    });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong" });
  }
};

// User view their own request history
exports.getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('[MY_REQUESTS] Fetching request history for user:', userId);
    
    const requests = await ChangeRequest.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log(`[MY_REQUESTS] Found ${requests.length} requests`);
    res.json(requests);
  } catch (err) {
    console.error('[MY_REQUESTS] Error:', err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// Admin view all pending requests
exports.getAllRequests = async (req, res) => {
  try {
    console.log('[REQUESTS] Fetching all pending change requests...');
    console.log('[REQUESTS] Admin user:', req.user);
    
    const requests = await ChangeRequest.find({ status: "pending" }).populate("userId");
    console.log(`[REQUESTS] Found ${requests.length} pending requests`);
    
    res.json(requests);
  } catch (err) {
    console.error('[REQUESTS] Error fetching requests:', err.message);
    console.error('[REQUESTS] Stack:', err.stack);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// Admin approves
exports.approveRequest = async (req, res) => {
  try {
    const id = req.params.id;
    const request = await ChangeRequest.findById(id).populate('userId');
    
    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: "Request already processed" });
    }

    // Prepare update object
    const updateData = {};
    if (request.requestedChanges.name) {
      updateData.name = request.requestedChanges.name;
    }
    if (request.requestedChanges.email) {
      updateData.email = request.requestedChanges.email;
    }

    // Update user data using findByIdAndUpdate (won't create new document)
    const updatedUser = await User.findByIdAndUpdate(
      request.userId._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update request status
    request.status = "approved";
    request.adminComment = "Your changes have been applied successfully";
    await request.save();

    console.log('✅ Request approved. User updated:', updatedUser.name, updatedUser.email);

    res.json({ 
      success: true, 
      message: "Request approved & user updated",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email
      }
    });
  } catch (err) {
    console.error('Error approving request:', err);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// Admin rejects
exports.rejectRequest = async (req, res) => {
  try {
    const id = req.params.id;
    const request = await ChangeRequest.findById(id);

    if (!request) return res.status(404).json({ error: "Request not found" });

    request.status = "rejected";
    request.adminComment = req.body.comment;
    await request.save();

    res.json({ success: true, message: "Request rejected" });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong" });
  }
};
