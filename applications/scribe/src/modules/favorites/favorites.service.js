import { AppError } from '../../common/contract/response.js';
import { ERROR_CODES, PROPERTY_STATUS } from '../../constants/index.js';
import { maskName } from '../../helpers/index.js';

export function createFavoritesService({ repo }) {
  async function listFavorites(userId) {
    const [favs, allProperties] = await Promise.all([
      repo.listFavoritesByUser(userId),
      repo.listProperties(),
    ]);
    const propMap = new Map(allProperties.map((p) => [p.id, p]));
    return favs
      .map((f) => {
        const p = propMap.get(f.propertyId);
        if (!p || p.status !== PROPERTY_STATUS.ACTIVE) return null;
        return {
          id: f.id,
          propertyId: p.id,
          propertySlug: p.slug,
          createdAt: f.createdAt,
          property: {
            id: p.id,
            slug: p.slug,
            name: p.name,
            place: p.place,
            type: p.type,
            price: p.price,
            currency: p.currency,
            rating: p.rating,
            image: p.image,
            hostDisplayName: maskName(p.hostName),
          },
        };
      })
      .filter(Boolean);
  }

  async function addFavorite(userId, propertyIdOrSlug) {
    const property = await repo.findPropertyByIdOrSlug(propertyIdOrSlug);
    if (!property || property.status !== PROPERTY_STATUS.ACTIVE) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Accommodation not found');
    }
    const created = await repo.addFavorite(userId, property.id);
    return {
      ...created,
      propertySlug: property.slug,
    };
  }

  async function removeFavorite(userId, propertyIdOrSlug) {
    const property = await repo.findPropertyByIdOrSlug(propertyIdOrSlug);
    const targetId = property ? property.id : propertyIdOrSlug;
    await repo.removeFavorite(userId, targetId);
  }

  return {
    listFavorites,
    addFavorite,
    removeFavorite,
  };
}
