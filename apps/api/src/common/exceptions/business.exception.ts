import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Business logic exceptions with semantic error codes.
 * Use these instead of raw HttpExceptions to keep business logic
 * decoupled from HTTP concerns.
 */
export class BusinessException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    public readonly code?: string,
  ) {
    super({ message, code, statusCode }, statusCode);
  }
}

export class ResourceNotFoundException extends BusinessException {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} with id '${id}' not found` : `${resource} not found`,
      HttpStatus.NOT_FOUND,
      'RESOURCE_NOT_FOUND',
    );
  }
}

export class DuplicateResourceException extends BusinessException {
  constructor(resource: string, field?: string) {
    super(
      field ? `${resource} with this ${field} already exists` : `${resource} already exists`,
      HttpStatus.CONFLICT,
      'DUPLICATE_RESOURCE',
    );
  }
}

export class InsufficientBalanceException extends BusinessException {
  constructor() {
    super('Insufficient wallet balance', HttpStatus.BAD_REQUEST, 'INSUFFICIENT_BALANCE');
  }
}

export class InvalidStatusTransitionException extends BusinessException {
  constructor(from: string, to: string) {
    super(
      `Cannot transition from '${from}' to '${to}'`,
      HttpStatus.BAD_REQUEST,
      'INVALID_STATUS_TRANSITION',
    );
  }
}

export class CampaignFullException extends BusinessException {
  constructor() {
    super(
      'This campaign has reached its maximum number of approved creators',
      HttpStatus.CONFLICT,
      'CAMPAIGN_FULL',
    );
  }
}

export class UnauthorizedActionException extends BusinessException {
  constructor(action?: string) {
    super(
      action ? `You are not authorized to ${action}` : 'Unauthorized action',
      HttpStatus.FORBIDDEN,
      'UNAUTHORIZED_ACTION',
    );
  }
}
