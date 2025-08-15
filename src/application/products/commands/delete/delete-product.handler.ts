import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PRODUCT_REPO, ProductRepo } from '../../../ports/product.repo';
import { DeleteProductCommand } from './delete-product.command';

@CommandHandler(DeleteProductCommand)
export class DeleteProductCommandHandler implements ICommandHandler<DeleteProductCommand> {
  constructor(@Inject(PRODUCT_REPO) private readonly products: ProductRepo) {}
  async execute(cmd: DeleteProductCommand) {
    await this.products.delete(cmd.productId, cmd.sellerId);
    return { id: cmd.productId };
  }
}


