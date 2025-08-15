import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PRODUCT_REPO, ProductRepo } from '../../../ports/product.repo';
import { CreateProductCommand } from './create-product.command';

@CommandHandler(CreateProductCommand)
export class CreateProductCommandHandler implements ICommandHandler<CreateProductCommand> {
  constructor(@Inject(PRODUCT_REPO) private readonly products: ProductRepo) {}

  async execute(cmd: CreateProductCommand) {
    if (cmd.cost % 5 !== 0) throw new BadRequestException('Cost must be multiple of 5');
    const id = await this.products.create({
      productName: cmd.productName,
      cost: cmd.cost,
      amountAvailable: cmd.amountAvailable,
      sellerId: cmd.sellerId,
    });
    return { id };
  }
}


