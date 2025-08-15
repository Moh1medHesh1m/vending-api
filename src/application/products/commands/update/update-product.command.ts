export class UpdateProductCommand {
  constructor(
    public readonly sellerId: string,
    public readonly productId: string,
    public readonly data: { productName?: string; cost?: number; amountAvailable?: number },
  ) {}
}


