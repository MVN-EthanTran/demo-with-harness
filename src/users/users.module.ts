import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

/**
 * Owns the `users` table. Registers the entity with `forFeature` (picked up by
 * `autoLoadEntities`) and exports `UsersService` for other modules (e.g. auth).
 */
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
