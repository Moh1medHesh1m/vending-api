export class CreateProductCommand {
  constructor(
    public readonly sellerId: string,
    public readonly productName: string,
    public readonly cost: number,
    public readonly amountAvailable: number,
  ) {}
}


