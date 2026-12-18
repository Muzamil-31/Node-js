import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';

// Called only by the local setup script, never from a public route.
export async function promoteFirstAdmin(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) {
    throw new ErrorResponse('Provide the account ID returned at registration', 400);
  }
  if (await User.exists({ role: 'admin', isActive: true })) {
    throw new ErrorResponse('An active administrator already exists', 409);
  }
  const result = await User.updateOne({ _id: id, isActive: true, role: 'user' }, {
    $set: { role: 'admin', sessions: [] },
    $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 },
    $inc: { tokenVersion: 1 }
  });
  if (!result.modifiedCount) throw new ErrorResponse('Active user not found', 404);
}
