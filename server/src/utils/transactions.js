const mongoose = require('mongoose');

/**
 * Execute operations within a transaction
 * Automatically handles commit/abort
 * 
 * @param {Function} callback - Async function that receives session
 * @returns {Promise} Result of the transaction
 */
async function withTransaction(callback) {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    const result = await callback(session);
    
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Accept a skill swap request and create session
 * This is a critical operation that must be atomic
 */
async function acceptRequestAndCreateSession(requestId, sessionData, userId) {
  return withTransaction(async (session) => {
    const Request = mongoose.model('Request');
    const Session = mongoose.model('Session');
    const Notification = mongoose.model('Notification');
    
    // 1. Update request status
    const request = await Request.findOneAndUpdate(
      { _id: requestId, status: 'pending', isDeleted: false },
      { $set: { status: 'accepted' } },
      { new: true, session }
    );
    
    if (!request) {
      throw new Error('Request not found or already processed');
    }
    
    // 2. Check for scheduling conflicts
    const conflicts = await Session.checkConflict(
      sessionData.mentor,
      sessionData.scheduledAt,
      sessionData.durationMinutes
    );
    
    if (conflicts) {
      throw new Error('Mentor has a scheduling conflict at this time');
    }
    
    // 3. Create session
    const newSession = await Session.create([{
      ...sessionData,
      request: requestId,
      status: 'scheduled',
    }], { session });
    
    // 4. Create notifications for both parties
    await Notification.create([
      {
        user: request.sender,
        type: 'session',
        title: 'Session Scheduled',
        body: `Your session for ${sessionData.skill} has been scheduled`,
        link: `/sessions/${newSession[0]._id}`,
        priority: 'high',
      },
      {
        user: request.receiver,
        type: 'session',
        title: 'Session Scheduled',
        body: `Session scheduled for ${sessionData.skill}`,
        link: `/sessions/${newSession[0]._id}`,
        priority: 'high',
      }
    ], { session });
    
    return { request, session: newSession[0] };
  });
}

/**
 * Complete a session and issue certificates
 * Ensures both operations succeed or both fail
 */
async function completeSessionAndIssueCertificates(sessionId, feedbackData) {
  return withTransaction(async (session) => {
    const Session = mongoose.model('Session');
    const Certificate = mongoose.model('Certificate');
    const User = mongoose.model('User');
    const Notification = mongoose.model('Notification');
    
    // 1. Update session status
    const sessionDoc = await Session.findOneAndUpdate(
      { _id: sessionId, status: 'in-progress', isDeleted: false },
      { 
        $set: { 
          status: 'completed',
          'completion.completedAt': new Date(),
          'completion.actualDurationMinutes': feedbackData.durationMinutes || 60,
        }
      },
      { new: true, session }
    ).populate('mentor student');
    
    if (!sessionDoc) {
      throw new Error('Session not found or cannot be completed');
    }
    
    // 2. Check if certificates can be issued (based on completion criteria)
    const canIssueCertificates = 
      sessionDoc.assignmentsCompleted >= sessionDoc.assignmentsTotal * 0.8; // 80% completion
    
    const certificates = [];
    
    if (canIssueCertificates) {
      // 3. Issue certificate to student
      const studentCert = await Certificate.create([{
        session: sessionId,
        recipient: sessionDoc.student._id,
        student: sessionDoc.student._id,
        certificateType: 'student',
        skill: sessionDoc.skill,
      }], { session });
      certificates.push(studentCert[0]);
      
      // 4. Issue certificate to mentor
      const mentorCert = await Certificate.create([{
        session: sessionId,
        recipient: sessionDoc.mentor._id,
        mentor: sessionDoc.mentor._id,
        certificateType: 'mentor',
        skill: sessionDoc.skill,
      }], { session });
      certificates.push(mentorCert[0]);
      
      // 5. Send notifications
      await Notification.create([
        {
          user: sessionDoc.student._id,
          type: 'certificate',
          title: 'Certificate Earned!',
          body: `You've earned a certificate for completing ${sessionDoc.skill}`,
          link: `/certificates/${studentCert[0]._id}`,
          priority: 'high',
        },
        {
          user: sessionDoc.mentor._id,
          type: 'certificate',
          title: 'Certificate Issued',
          body: `Certificate issued for teaching ${sessionDoc.skill}`,
          link: `/certificates/${mentorCert[0]._id}`,
          priority: 'medium',
        }
      ], { session });
    }
    
    // 6. Update user reputation scores
    await User.findByIdAndUpdate(
      sessionDoc.student._id,
      { $inc: { totalSessionsCompleted: 1 } },
      { session }
    );
    
    await User.findByIdAndUpdate(
      sessionDoc.mentor._id,
      { $inc: { totalSessionsCompleted: 1 } },
      { session }
    );
    
    return { 
      session: sessionDoc, 
      certificates,
      certificatesIssued: canIssueCertificates,
    };
  });
}

/**
 * Cancel a session and update related entities
 */
async function cancelSession(sessionId, cancelledBy, reason) {
  return withTransaction(async (session) => {
    const Session = mongoose.model('Session');
    const Request = mongoose.model('Request');
    const Notification = mongoose.model('Notification');
    
    // 1. Update session
    const sessionDoc = await Session.findOneAndUpdate(
      { _id: sessionId, status: { $in: ['scheduled', 'in-progress'] }, isDeleted: false },
      { $set: { status: 'cancelled' } },
      { new: true, session }
    ).populate('mentor student');
    
    if (!sessionDoc) {
      throw new Error('Session not found or cannot be cancelled');
    }
    
    // 2. Update original request to pending (allow rescheduling)
    await Request.findByIdAndUpdate(
      sessionDoc.request,
      { $set: { status: 'pending' } },
      { session }
    );
    
    // 3. Notify both parties
    const otherUser = cancelledBy.toString() === sessionDoc.mentor._id.toString() 
      ? sessionDoc.student._id 
      : sessionDoc.mentor._id;
    
    await Notification.create([{
      user: otherUser,
      type: 'session',
      title: 'Session Cancelled',
      body: `Your ${sessionDoc.skill} session has been cancelled. ${reason || ''}`,
      link: `/requests`,
      priority: 'high',
    }], { session });
    
    return sessionDoc;
  });
}

/**
 * Soft delete a request and cleanup related data
 */
async function deleteRequestCascade(requestId, deletedBy) {
  return withTransaction(async (session) => {
    const Request = mongoose.model('Request');
    const Session = mongoose.model('Session');
    
    // 1. Soft delete request
    const request = await Request.findById(requestId).session(session);
    if (!request) {
      throw new Error('Request not found');
    }
    
    await request.softDelete(deletedBy);
    
    // 2. Cancel any scheduled sessions for this request
    await Session.updateMany(
      { request: requestId, status: 'scheduled', isDeleted: false },
      { $set: { status: 'cancelled' } },
      { session }
    );
    
    return request;
  });
}

module.exports = {
  withTransaction,
  acceptRequestAndCreateSession,
  completeSessionAndIssueCertificates,
  cancelSession,
  deleteRequestCascade,
};
