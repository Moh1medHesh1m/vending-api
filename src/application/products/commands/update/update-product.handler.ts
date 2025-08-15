import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PRODUCT_REPO, ProductRepo } from '../../../ports/product.repo';
import { UpdateProductCommand } from './update-product.command';

@CommandHandler(UpdateProductCommand)
export class UpdateProductCommandHandler implements ICommandHandler<UpdateProductCommand> {
  constructor(@Inject(PRODUCT_REPO) private readonly products: ProductRepo) {}

  async execute(cmd: UpdateProductCommand) {
    if (cmd.data.cost !== undefined && cmd.data.cost % 5 !== 0) {
      throw new BadRequestException('Cost must be multiple of 5');
    }
    await this.products.update(cmd.productId, cmd.sellerId, cmd.data);
    return { id: cmd.productId };
  }
}


