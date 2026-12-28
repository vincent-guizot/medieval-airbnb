import { AppError } from '../../common/contract/response.js';
import { buildPagination, toOffsetLimit } from '../../common/pagination/pagination.js';
import { ERROR_CODES, INVITATION_STATUS, ROLES } from '../../constants/index.js';

export function createInvitationsService({ repo, propertiesService }) {
  async function syncCoHostRole(userId) {
    const user = await repo.findUserById(userId);
    if (!user || user.role === ROLES.ADMIN || user.role === ROLES.HOST) return;
    const allInvitations = await repo.listInvitations();
    const hasAccepted = allInvitations.some(
      (i) => i.memberId === userId && i.status === INVITATION_STATUS.ACCEPTED,
    );
    const nextRole = hasAccepted ? ROLES.CO_HOST : ROLES.MEMBER;
    if (user.role !== nextRole) {
      await repo.updateUser(userId, { role: nextRole });
    }
  }

  async function enrichInvitations(rows) {
    const [properties, users] = await Promise.all([repo.listProperties(), repo.listUsers()]);
    const propMap = new Map(properties.map((p) => [p.id, p]));
    const userMap = new Map(users.map((u) => [u.id, u]));
    return rows.map((inv) => {
      const prop = propMap.get(inv.propertyId);
      const host = userMap.get(inv.hostId);
      const member = userMap.get(inv.memberId);
      return {
        ...inv,
        property: prop
          ? { id: prop.id, slug: prop.slug, name: prop.name, place: prop.place, image: prop.image }
          : null,
        host: host ? { id: host.id, name: host.name } : null,
        member: member ? { id: member.id, name: member.name, email: member.email } : null,
      };
    });
  }

  async function listInvitations(user, query) {
    const all = await repo.listInvitations();
    let filtered;

    if (query.scope === 'property') {
      if (!query.propertyId) {
        throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'propertyId is required');
      }
      const prop = await propertiesService.assertPropertyAccess(user, query.propertyId, {
        hostOrAdminOnly: true,
      });
      filtered = all.filter(
        (i) =>
          i.propertyId === prop.id &&
          [INVITATION_STATUS.ACCEPTED, INVITATION_STATUS.PENDING].includes(i.status),
      );
    } else {
      filtered = all.filter(
        (i) =>
          i.memberId === user.id &&
          i.status !== INVITATION_STATUS.REVOKED &&
          (!query.status || query.status === 'All' || i.status === query.status),
      );
    }

    const enriched = await enrichInvitations(filtered);
    const { page, limit, offset } = toOffsetLimit(query);
    return {
      items: enriched.slice(offset, offset + limit),
      pagination: buildPagination({ page, limit, total: enriched.length }),
    };
  }

  async function createInvitation(user, { propertyId, email }) {
    const prop = await propertiesService.assertPropertyAccess(user, propertyId, {
      hostOrAdminOnly: true,
    });
    const target = await repo.findUserByEmail(email);
    if (!target) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Registered member email not found');
    }
    if (target.id === prop.ownerId || ![ROLES.MEMBER, ROLES.CO_HOST].includes(target.role)) {
      throw new AppError(
        422,
        ERROR_CODES.UNPROCESSABLE,
        'Only registered member or co-host accounts can be invited',
      );
    }

    const all = await repo.listInvitations();
    const duplicate = all.find(
      (i) =>
        i.propertyId === prop.id &&
        i.memberId === target.id &&
        [INVITATION_STATUS.PENDING, INVITATION_STATUS.ACCEPTED].includes(i.status),
    );
    if (duplicate) {
      throw new AppError(
        409,
        ERROR_CODES.INVITATION_EXISTS,
        'This account already has an active or pending invitation for this property',
      );
    }

    const created = await repo.createInvitation({
      propertyId: prop.id,
      hostId: prop.ownerId,
      memberId: target.id,
      status: INVITATION_STATUS.PENDING,
    });

    const [enriched] = await enrichInvitations([created]);
    return enriched;
  }

  async function respondInvitation(user, id, { status }) {
    const inv = await repo.findInvitationById(id);
    if (!inv) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Invitation not found');
    }
    if (inv.memberId !== user.id) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Cannot respond to another user invitation');
    }
    if (inv.status !== INVITATION_STATUS.PENDING) {
      throw new AppError(422, ERROR_CODES.UNPROCESSABLE, 'Invitation is no longer pending');
    }

    const updated = await repo.updateInvitation(id, { status });
    await syncCoHostRole(user.id);
    const [enriched] = await enrichInvitations([updated]);
    return enriched;
  }

  async function revokeInvitation(user, id) {
    const inv = await repo.findInvitationById(id);
    if (!inv) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Invitation not found');
    }
    await propertiesService.assertPropertyAccess(user, inv.propertyId, { hostOrAdminOnly: true });

    await repo.updateInvitation(id, { status: INVITATION_STATUS.REVOKED });
    await syncCoHostRole(inv.memberId);
  }

  return {
    syncCoHostRole,
    listInvitations,
    createInvitation,
    respondInvitation,
    revokeInvitation,
  };
}
