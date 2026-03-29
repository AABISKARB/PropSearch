from enum import Enum

class PropertyType(str, Enum):
    HOUSE = "house"
    UNIT = "unit"
    TOWNHOUSE = "townhouse"
    LAND = "land"

class PropertyStatus(str, Enum):
    ACTIVE = "active"
    UNDER_OFFER = "under_offer"
    SOLD = "sold"

DEFAULT_PAGINATION_LIMIT = 12
MAX_PAGINATION_LIMIT = 50
