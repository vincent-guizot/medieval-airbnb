import { AppError } from '../../common/contract/response.js';
import { buildPagination, toOffsetLimit } from '../../common/pagination/pagination.js';
import { ERROR_CODES, INVITATION_STATUS, ROLES } from '../../constants/index.js';

function toUserDto(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.username || user.email.split('@')[0],
    role: user.role,
    verified: Boolean(user.verified),
    suspended: Boolean(user.suspended),
    status: user.suspended ? 'Suspended' : 'Active',
    verification: user.verified ? 'Verified' : 'Pending',
    location: user.location || '',
    bio: user.bio || '',
    preference: user.preference || '',
    createdAt: user.createdAt,
  };
}

export function createUsersService({ repo }) {
  async function updateMyProfile(userId, patch) {
    const updated = await repo.updateUser(userId, patch);
    if (!updated) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'User not found');
    }
    return toUserDto(updated);
  }

  async function listUsers(query) {
    const all = (await repo.listUsers()).map(toUserDto);
    const term = String(query.q || '').trim().toLowerCase();

    const filtered = all.filter((u) => {
      if (term && !`${u.name} ${u.email} ${u.username}`.toLowerCase().includes(term)) return false;
      if (query.role && query.role !== 'All' && u.role !== query.role) return false;
      if (query.status && query.status !== 'All' && u.status !== query.status) return false;
      if (query.verification && query.verification !== 'All' && u.verification !== query.verification) {
        return false;
      }
      return true;
    });

    const { page, limit, offset } = toOffsetLimit(query);
    return {
      items: filtered.slice(offset, offset + limit),
      pagination: buildPagination({ page, limit, total: filtered.length }),
    };
  }

  async function adminUpdateUser(id, { action }) {
    const target = await repo.findUserById(id);
    if (!target) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'User not found');
    }
    if (target.role === ROLES.ADMIN) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Administrator accounts cannot be modified');
    }

    if (action === 'verify') {
      const updated = await repo.updateUser(id, { verified: true });
      return toUserDto(updated);
    }

    if (action === 'suspend') {
      const nextSuspended = !target.suspended;
      const updated = await repo.updateUser(id, { suspended: nextSuspended });
      if (nextSuspended) {
        await repo.revokeAllUserRefreshTokens(id);
      }
      return toUserDto(updated);
    }

    if (action === 'promote') {
      if (target.role !== ROLES.MEMBER || target.suspended) {
        throw new AppError(
          422,
          ERROR_CODES.UNPROCESSABLE,
          'Only active member accounts can be promoted to Host',
        );
      }
      const updated = await repo.updateUser(id, { role: ROLES.HOST });
      const invitations = await repo.listInvitations();
      for (const inv of invitations) {
        if (inv.memberId === id && inv.status === INVITATION_STATUS.PENDING) {
          await repo.updateInvitation(inv.id, { status: INVITATION_STATUS.REVOKED });
        }
      }
      return toUserDto(updated);
    }

    throw new AppError(400, ERROR_CODES.BAD_REQUEST, 'Unsupported user action');
  }

  return {
    updateMyProfile,
    listUsers,
    adminUpdateUser,
  };
}
