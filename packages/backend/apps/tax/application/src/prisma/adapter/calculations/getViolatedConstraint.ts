interface DriverAdapterConstraintError {
  cause?: { constraint?: { index?: unknown } };
}

interface KnownRequestError {
  meta?: Record<string, unknown> | undefined;
}

export function getViolatedConstraint(error: KnownRequestError): unknown {
  const driverAdapterError: DriverAdapterConstraintError | undefined = error
    .meta?.['driverAdapterError'] as DriverAdapterConstraintError | undefined;

  return driverAdapterError?.cause?.constraint?.index;
}
