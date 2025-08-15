export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');
export interface UnitOfWork {
  transaction<T>(work: (manager: any) => Promise<T>): Promise<T>;
}
