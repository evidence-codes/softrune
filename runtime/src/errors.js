/** Base error carrying a stable machine-readable code. */
export class SoftruneError extends Error {
  constructor(message, code, options) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
  }
}
export class ValidationError extends SoftruneError {
  constructor(message) { super(message, 'INVALID_INPUT'); }
}
export class InvalidTransitionError extends SoftruneError {
  constructor(message) { super(message, 'INVALID_TRANSITION'); }
}
export class ConflictError extends SoftruneError {
  constructor(message) { super(message, 'REVISION_CONFLICT'); }
}
export class CorruptStateError extends SoftruneError {
  constructor(message, options) { super(message, 'CORRUPT_STATE', options); }
}
