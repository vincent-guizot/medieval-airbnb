import { PROPERTY_STATUS } from '../../constants/index.js';

export function byPublicActiveProperty(extra = {}) {
  return {
    status: PROPERTY_STATUS.ACTIVE,
    ...extra,
  };
}

export function byUserOwner(userId, extra = {}) {
  return {
    userId,
    ...extra,
  };
}

export function byPropertyOwner(ownerId, extra = {}) {
  return {
    ownerId,
    ...extra,
  };
}
