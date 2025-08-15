import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { PRODUCT_REPO, ProductRepo } from '../../application/ports/product.repo';
import { Inject } from '@nestjs/common';
import { JwtAuthGuard } from '../../application/auth/jwt.guard';
import { Roles } from '../../application/auth/roles.decorator';
import { RolesGuard } from '../../application/auth/roles.guard';
import { CommandBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '../../application/products/commands/create/create-product.command';
import { UpdateProductCommand } from '../../application/products/commands/update/update-product.command';
import { DeleteProductCommand } from '../../application/products/commands/delete/delete-product.command';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { RequestWithUser } from '../../application/auth/request.types';
import { UserRole } from '../../domain/enums/user-role.enum';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(@Inject(PRODUCT_REPO) private readonly products: ProductRepo, private readonly commandBus: CommandBus) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of all products',
    schema: {
      example: [
        {
          id: 'uuid',
          productName: 'Coca Cola',
          cost: 50,
          amountAvailable: 10,
          sellerId: 'uuid'
        }
      ]
    }
  })
  async list() {
    return this.products.list();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new product (SELLER only)' })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Product successfully created',
    schema: {
      example: {
        id: 'uuid',
        productName: 'Coca Cola',
        cost: 50,
        amountAvailable: 10,
        sellerId: 'uuid'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - SELLER role required' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async create(@Body() dto: CreateProductDto, @Req() req: RequestWithUser) {
    const result = await this.commandBus.execute(
      new CreateProductCommand(req.user.userId, dto.productName, dto.cost, dto.amountAvailable),
    );
    return result;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update product (SELLER only, own products)' })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Product successfully updated',
    schema: {
      example: {
        id: 'uuid',
        productName: 'Updated Coca Cola',
        cost: 60,
        amountAvailable: 15,
        sellerId: 'uuid'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - SELLER role required or not product owner' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto, @Req() req: RequestWithUser) {
    const result = await this.commandBus.execute(
      new UpdateProductCommand(req.user.userId, id, dto),
    );
    return result;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete product (SELLER only, own products)' })
  @ApiResponse({ status: 204, description: 'Product successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - SELLER role required or not product owner' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    await this.commandBus.execute(new DeleteProductCommand(req.user.userId, id));
  }
}
