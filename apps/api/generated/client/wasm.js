
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
  skip
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 6.3.1
 * Query Engine version: acc0b9dd43eb689cbd20c9470515d719db10d0b0
 */
Prisma.prismaVersion = {
  client: "6.3.1",
  engine: "acc0b9dd43eb689cbd20c9470515d719db10d0b0"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}



/**
 * Enums
 */

exports.Prisma.TransactionIsolationLevel = makeStrictEnum({
  ReadUncommitted: 'ReadUncommitted',
  ReadCommitted: 'ReadCommitted',
  RepeatableRead: 'RepeatableRead',
  Serializable: 'Serializable'
});

exports.Prisma.AgencyScalarFieldEnum = {
  id: 'id',
  name: 'name',
  licenseNo: 'licenseNo',
  commissionPct: 'commissionPct',
  status: 'status',
  createdAt: 'createdAt'
};

exports.Prisma.UserScalarFieldEnum = {
  id: 'id',
  email: 'email',
  passwordHash: 'passwordHash',
  fullName: 'fullName',
  phone: 'phone',
  role: 'role',
  agencyId: 'agencyId',
  isActive: 'isActive',
  guideId: 'guideId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RefreshTokenScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  tokenHash: 'tokenHash',
  expiresAt: 'expiresAt',
  revokedAt: 'revokedAt'
};

exports.Prisma.AuditLogScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  entityType: 'entityType',
  entityId: 'entityId',
  action: 'action',
  before: 'before',
  after: 'after',
  ip: 'ip',
  createdAt: 'createdAt'
};

exports.Prisma.PackageScalarFieldEnum = {
  id: 'id',
  code: 'code',
  title: 'title',
  tier: 'tier',
  citySequence: 'citySequence',
  targetPax: 'targetPax',
  marginPct: 'marginPct',
  status: 'status',
  createdById: 'createdById',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PackageFlightScalarFieldEnum = {
  id: 'id',
  packageId: 'packageId',
  airline: 'airline',
  routeFrom: 'routeFrom',
  routeTo: 'routeTo',
  departDate: 'departDate',
  returnDate: 'returnDate',
  baseTicketCost: 'baseTicketCost',
  currency: 'currency'
};

exports.Prisma.PackageHotelLegScalarFieldEnum = {
  id: 'id',
  packageId: 'packageId',
  city: 'city',
  hotelName: 'hotelName',
  nights: 'nights',
  roomRate: 'roomRate',
  currency: 'currency',
  starRating: 'starRating',
  orderIndex: 'orderIndex',
  occupancyOverride: 'occupancyOverride',
  quoteStatus: 'quoteStatus'
};

exports.Prisma.PackageServiceScalarFieldEnum = {
  id: 'id',
  packageId: 'packageId',
  name: 'name',
  type: 'type',
  cost: 'cost',
  currency: 'currency',
  perPerson: 'perPerson',
  quoteStatus: 'quoteStatus',
  linkedDay: 'linkedDay',
  itineraryStep: 'itineraryStep',
  category: 'category'
};

exports.Prisma.PackagePricingScalarFieldEnum = {
  id: 'id',
  packageId: 'packageId',
  quadCost: 'quadCost',
  tripleCost: 'tripleCost',
  doubleCost: 'doubleCost',
  singleCost: 'singleCost',
  quadSell: 'quadSell',
  tripleSell: 'tripleSell',
  doubleSell: 'doubleSell',
  singleSell: 'singleSell',
  fxSnapshot: 'fxSnapshot',
  computedAt: 'computedAt'
};

exports.Prisma.DepartureScalarFieldEnum = {
  id: 'id',
  code: 'code',
  packageId: 'packageId',
  startDate: 'startDate',
  endDate: 'endDate',
  totalCapacity: 'totalCapacity',
  seatsSold: 'seatsSold',
  status: 'status',
  flightDetails: 'flightDetails',
  createdAt: 'createdAt'
};

exports.Prisma.GuideScalarFieldEnum = {
  id: 'id',
  fullName: 'fullName',
  photoUrl: 'photoUrl',
  phone: 'phone',
  email: 'email',
  languages: 'languages',
  roles: 'roles',
  licenseNo: 'licenseNo',
  licenseExpiry: 'licenseExpiry',
  baseCity: 'baseCity',
  dailyRate: 'dailyRate',
  rateCurrency: 'rateCurrency',
  rating: 'rating',
  notes: 'notes',
  status: 'status',
  agencyId: 'agencyId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.GuideDocumentScalarFieldEnum = {
  id: 'id',
  guideId: 'guideId',
  type: 'type',
  s3Key: 's3Key',
  mimeType: 'mimeType',
  expiryDate: 'expiryDate',
  status: 'status',
  verifiedById: 'verifiedById',
  verifiedAt: 'verifiedAt',
  createdAt: 'createdAt'
};

exports.Prisma.GuideAssignmentScalarFieldEnum = {
  id: 'id',
  guideId: 'guideId',
  departureId: 'departureId',
  packageId: 'packageId',
  role: 'role',
  startDate: 'startDate',
  endDate: 'endDate',
  agreedRate: 'agreedRate',
  currency: 'currency',
  status: 'status',
  createdById: 'createdById',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.GuideAvailabilityScalarFieldEnum = {
  id: 'id',
  guideId: 'guideId',
  date: 'date',
  status: 'status',
  note: 'note'
};

exports.Prisma.BookingScalarFieldEnum = {
  id: 'id',
  code: 'code',
  departureId: 'departureId',
  customerFirst: 'customerFirst',
  customerLast: 'customerLast',
  phone: 'phone',
  email: 'email',
  passengerCount: 'passengerCount',
  roomType: 'roomType',
  totalAmount: 'totalAmount',
  depositRequired: 'depositRequired',
  amountPaid: 'amountPaid',
  status: 'status',
  agencyId: 'agencyId',
  createdById: 'createdById',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PassengerScalarFieldEnum = {
  id: 'id',
  bookingId: 'bookingId',
  firstName: 'firstName',
  lastName: 'lastName',
  passportNo: 'passportNo',
  passportExpiry: 'passportExpiry',
  nationality: 'nationality',
  dob: 'dob',
  gender: 'gender',
  visaStatus: 'visaStatus'
};

exports.Prisma.PaymentScheduleScalarFieldEnum = {
  id: 'id',
  bookingId: 'bookingId',
  label: 'label',
  dueDate: 'dueDate',
  amount: 'amount',
  status: 'status'
};

exports.Prisma.PaymentScalarFieldEnum = {
  id: 'id',
  bookingId: 'bookingId',
  amount: 'amount',
  currency: 'currency',
  method: 'method',
  referenceNo: 'referenceNo',
  status: 'status',
  recordedById: 'recordedById',
  approvedById: 'approvedById',
  approvedAt: 'approvedAt',
  rejectionReason: 'rejectionReason',
  createdAt: 'createdAt'
};

exports.Prisma.RefundScalarFieldEnum = {
  id: 'id',
  paymentId: 'paymentId',
  amount: 'amount',
  reason: 'reason',
  status: 'status',
  approvedById: 'approvedById',
  processedAt: 'processedAt',
  createdAt: 'createdAt'
};

exports.Prisma.DocumentScalarFieldEnum = {
  id: 'id',
  passengerId: 'passengerId',
  type: 'type',
  s3Key: 's3Key',
  mimeType: 'mimeType',
  expiryDate: 'expiryDate',
  status: 'status',
  rejectionReason: 'rejectionReason',
  verifiedById: 'verifiedById',
  verifiedAt: 'verifiedAt',
  createdAt: 'createdAt'
};

exports.Prisma.NotificationScalarFieldEnum = {
  id: 'id',
  channel: 'channel',
  toAddress: 'toAddress',
  templateKey: 'templateKey',
  payload: 'payload',
  status: 'status',
  sentAt: 'sentAt',
  createdAt: 'createdAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.NullableJsonNullValueInput = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};

exports.Prisma.NullsOrder = {
  first: 'first',
  last: 'last'
};

exports.Prisma.JsonNullValueFilter = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull,
  AnyNull: Prisma.AnyNull
};
exports.AgencyStatus = exports.$Enums.AgencyStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED'
};

exports.Role = exports.$Enums.Role = {
  HQ_ADMIN: 'HQ_ADMIN',
  HQ_MANAGER: 'HQ_MANAGER',
  SALES_AGENT: 'SALES_AGENT',
  PARTNER_ADMIN: 'PARTNER_ADMIN',
  PARTNER_AGENT: 'PARTNER_AGENT',
  PILGRIM: 'PILGRIM',
  GUIDE: 'GUIDE'
};

exports.PackageTier = exports.$Enums.PackageTier = {
  GOLD: 'GOLD',
  PLATINUM: 'PLATINUM'
};

exports.CitySequence = exports.$Enums.CitySequence = {
  MAKKAH_FIRST: 'MAKKAH_FIRST',
  MADINAH_FIRST: 'MADINAH_FIRST'
};

exports.PackageStatus = exports.$Enums.PackageStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED'
};

exports.ServiceType = exports.$Enums.ServiceType = {
  DIRECT: 'DIRECT',
  GROUP_OVERHEAD: 'GROUP_OVERHEAD'
};

exports.DepartureStatus = exports.$Enums.DepartureStatus = {
  DRAFT: 'DRAFT',
  OPEN: 'OPEN',
  FULL: 'FULL',
  CLOSED: 'CLOSED',
  DEPARTED: 'DEPARTED',
  COMPLETED: 'COMPLETED'
};

exports.GuideStatus = exports.$Enums.GuideStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ON_LEAVE: 'ON_LEAVE',
  BLACKLISTED: 'BLACKLISTED'
};

exports.GuideRole = exports.$Enums.GuideRole = {
  SHEIKH: 'SHEIKH',
  MUTAWWIF: 'MUTAWWIF',
  BUS_COORDINATOR: 'BUS_COORDINATOR',
  FEMALE_GUIDE: 'FEMALE_GUIDE',
  TOUR_LEADER: 'TOUR_LEADER'
};

exports.DocType = exports.$Enums.DocType = {
  PASSPORT: 'PASSPORT',
  VISA: 'VISA',
  VACCINATION: 'VACCINATION',
  PHOTO: 'PHOTO',
  OTHER: 'OTHER',
  LICENSE: 'LICENSE'
};

exports.DocStatus = exports.$Enums.DocStatus = {
  UPLOADED: 'UPLOADED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

exports.AssignmentStatus = exports.$Enums.AssignmentStatus = {
  PLANNED: 'PLANNED',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};

exports.AvailabilityStatus = exports.$Enums.AvailabilityStatus = {
  AVAILABLE: 'AVAILABLE',
  BOOKED: 'BOOKED',
  UNAVAILABLE: 'UNAVAILABLE'
};

exports.RoomType = exports.$Enums.RoomType = {
  QUAD: 'QUAD',
  TRIPLE: 'TRIPLE',
  DOUBLE: 'DOUBLE',
  SINGLE: 'SINGLE'
};

exports.BookingStatus = exports.$Enums.BookingStatus = {
  DRAFT: 'DRAFT',
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  FULLY_PAID: 'FULLY_PAID',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED'
};

exports.ScheduleStatus = exports.$Enums.ScheduleStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE'
};

exports.PaymentMethod = exports.$Enums.PaymentMethod = {
  CASH: 'CASH',
  BANK_TRANSFER: 'BANK_TRANSFER',
  POS: 'POS',
  CARD_ONLINE: 'CARD_ONLINE'
};

exports.PaymentStatus = exports.$Enums.PaymentStatus = {
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  REFUNDED: 'REFUNDED'
};

exports.RefundStatus = exports.$Enums.RefundStatus = {
  REQUESTED: 'REQUESTED',
  APPROVED: 'APPROVED',
  PROCESSED: 'PROCESSED',
  REJECTED: 'REJECTED'
};

exports.NotifChannel = exports.$Enums.NotifChannel = {
  EMAIL: 'EMAIL',
  SMS: 'SMS',
  WHATSAPP: 'WHATSAPP',
  IN_APP: 'IN_APP'
};

exports.NotifStatus = exports.$Enums.NotifStatus = {
  QUEUED: 'QUEUED',
  SENT: 'SENT',
  FAILED: 'FAILED'
};

exports.Prisma.ModelName = {
  Agency: 'Agency',
  User: 'User',
  RefreshToken: 'RefreshToken',
  AuditLog: 'AuditLog',
  Package: 'Package',
  PackageFlight: 'PackageFlight',
  PackageHotelLeg: 'PackageHotelLeg',
  PackageService: 'PackageService',
  PackagePricing: 'PackagePricing',
  Departure: 'Departure',
  Guide: 'Guide',
  GuideDocument: 'GuideDocument',
  GuideAssignment: 'GuideAssignment',
  GuideAvailability: 'GuideAvailability',
  Booking: 'Booking',
  Passenger: 'Passenger',
  PaymentSchedule: 'PaymentSchedule',
  Payment: 'Payment',
  Refund: 'Refund',
  Document: 'Document',
  Notification: 'Notification'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
