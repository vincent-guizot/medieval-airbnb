import { AppError } from '../../common/contract/response.js';
import { buildPagination, toOffsetLimit } from '../../common/pagination/pagination.js';
import { BOOKING_STATUS, CURRENCY, ERROR_CODES, PROPERTY_STATUS } from '../../constants/index.js';
import { maskName } from '../../helpers/index.js';

function toPublicPropertyDto(property, bookings = []) {
  const activeBookings = bookings
    .filter((b) => b.propertyId === property.id && b.status !== BOOKING_STATUS.CANCELLED)
    .map((b) => ({
      checkIn: b.checkIn,
      checkOut: b.checkOut,
      roomIndex: b.roomIndex,
    }));

  return {
    id: property.id,
    slug: property.slug,
    name: property.name,
    place: property.place,
    type: property.type,
    description: property.description,
    price: property.price,
    currency: property.currency || CURRENCY,
    capacity: property.capacity,
    rating: property.rating,
    image: property.image,
    roomName: property.roomName || 'Entire accommodation',
    bed: property.bed || 'Private accommodation',
    amenities: Array.isArray(property.amenities) ? property.amenities : [],
    rooms: Array.isArray(property.rooms) ? property.rooms : [],
    blockedDates: Array.isArray(property.blockedDates) ? property.blockedDates : [],
    reservedRanges: activeBookings,
    hostDisplayName: maskName(property.hostName || 'Lord Aethan'),
    createdAt: property.createdAt,
  };
}

function isAvailableForRange(property, bookings, checkIn, checkOut) {
  if (!checkIn || !checkOut || checkOut <= checkIn) return true;
  if (Array.isArray(property.blockedDates) && property.blockedDates.some((d) => d >= checkIn && d < checkOut)) {
    return false;
  }
  const roomsCount = Array.isArray(property.rooms) && property.rooms.length > 0 ? property.rooms.length : 1;
  for (let roomIndex = 0; roomIndex < roomsCount; roomIndex += 1) {
    const busy = bookings.some(
      (b) =>
        b.propertyId === property.id &&
        b.status !== BOOKING_STATUS.CANCELLED &&
        Number(b.roomIndex) === roomIndex &&
        b.checkIn < checkOut &&
        b.checkOut > checkIn,
    );
    if (!busy) return true;
  }
  return false;
}

export function createPublicPropertiesService({ repo }) {
  async function listPublicProperties(query) {
    const [allProperties, allBookings] = await Promise.all([
      repo.listProperties(),
      repo.listBookings(),
    ]);

    const term = String(query.q || '').trim().toLowerCase();
    let filtered = allProperties.filter((p) => {
      if (p.status !== PROPERTY_STATUS.ACTIVE) return false;
      if (term && !`${p.name} ${p.place} ${p.type}`.toLowerCase().includes(term)) return false;
      if (query.type && p.type !== query.type) return false;
      if (query.place && p.place !== query.place) return false;
      if (query.amenity && !(p.amenities || []).includes(query.amenity)) return false;
      if (query.guests && p.capacity < query.guests) return false;
      if (query.maxPrice && p.price > query.maxPrice) return false;
      if (query.minRating && p.rating < query.minRating) return false;
      if (query.checkIn && query.checkOut && !isAvailableForRange(p, allBookings, query.checkIn, query.checkOut)) {
        return false;
      }
      return true;
    });

    const sort = String(query.sort || '-createdAt');
    if (sort === 'price' || sort === 'low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === '-price') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === '-rating' || sort === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    const { page, limit, offset } = toOffsetLimit(query);
    const total = filtered.length;
    const items = filtered
      .slice(offset, offset + limit)
      .map((prop) => toPublicPropertyDto(prop, allBookings));

    return {
      items,
      pagination: buildPagination({ page, limit, total }),
    };
  }

  async function getPublicProperty(idOrSlug) {
    const [property, bookings] = await Promise.all([
      repo.findPropertyByIdOrSlug(idOrSlug),
      repo.listBookings(),
    ]);
    if (!property || property.status !== PROPERTY_STATUS.ACTIVE) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Accommodation not found');
    }
    return toPublicPropertyDto(property, bookings);
  }

  return {
    listPublicProperties,
    getPublicProperty,
  };
}
