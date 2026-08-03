import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Query,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CreatorProfilesService } from './creator-profiles.service';
import { UpdateCreatorProfileDto } from './dto/update-creator-profile.dto';
import { QueryCreatorsDto } from './dto/query-creators.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CloudinaryService } from '../../providers/storage/cloudinary.service';
import { UserRole } from '@prisma/client';

@ApiTags('Creator Profiles')
@Controller({ path: 'creator-profiles', version: '1' })
export class CreatorProfilesController {
  constructor(
    private readonly creatorProfilesService: CreatorProfilesService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Get('me')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current creator profile' })
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.creatorProfilesService.findByUserId(userId);
  }

  @Put('me')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update current creator profile' })
  updateMyProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateCreatorProfileDto,
  ) {
    return this.creatorProfilesService.updateMyProfile(userId, dto);
  }

  @Post('me/avatar')
  @Roles(UserRole.CREATOR)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBearerAuth('access-token')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload creator profile avatar image' })
  async uploadAvatar(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Please provide an image file');
    }

    const uploaded = await this.cloudinaryService.uploadBuffer(file.buffer, {
      folder: 'avatars',
      resourceType: 'image',
    });

    return this.creatorProfilesService.updateAvatar(userId, uploaded.secureUrl);
  }

  @Get()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Search/list creator profiles with filters & pagination' })
  findAll(@Query() query: QueryCreatorsDto) {
    return this.creatorProfilesService.findAll(query);
  }

  @Get(':userId')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get public profile of a creator by userId' })
  findByUserId(@Param('userId') userId: string) {
    return this.creatorProfilesService.findByUserId(userId);
  }
}
