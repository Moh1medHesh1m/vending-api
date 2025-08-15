export const PRODUCT_REPO = Symbol('PRODUCT_REPO');
export interface ProductRepo {
  findForUpdate(id: string, manager?: any): Promise<any | null>;
  saveStock(id: string, amountAvailable: number, manager?: any): Promise<void>;
  create(p: { productName: string; cost: number; amountAvailable: number; sellerId: string }): Promise<string>;
  list(): Promise<Array<{ id: string; productName: string; cost: number; amountAvailable: number; sellerId: string }>>;
  delete(id: string, sellerId: string): Promise<void>;
  update(id: string, sellerId: string, data: { productName?: string; cost?: number; amountAvailable?: number }): Promise<void>;
}
