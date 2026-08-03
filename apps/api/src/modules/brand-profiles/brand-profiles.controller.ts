import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { BrandProfilesService } from './brand-profiles.service';
import { UpdateBrandProfileDto } from './dto/update-brand-profile.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CloudinaryService } from '../../providers/storage/cloudinary.service';
import { UserRole } from '@prisma/client';

@ApiTags('Brand Profiles')
@Controller({ path: 'brand-profiles', version: '1' })
export class BrandProfilesController {
  constructor(
    private readonly brandProfilesService: BrandProfilesService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Get('me')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current brand profile' })
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.brandProfilesService.findByUserId(userId);
  }

  @Put('me')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update current brand profile' })
  updateMyProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateBrandProfileDto,
  ) {
    return this.brandProfilesService.updateMyProfile(userId, dto);
  }

  @Post('me/logo')
  @Roles(UserRole.BRAND)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBearerAuth('access-token')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload brand logo' })
  async uploadLogo(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Please provide a logo image file');
    }

    const uploaded = await this.cloudinaryService.uploadBuffer(file.buffer, {
      folder: 'brand_logos',
      resourceType: 'image',
    });

    return this.brandProfilesService.updateLogo(userId, uploaded.secureUrl);
  }

  @Get(':userId')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get brand profile by userId' })
  findByUserId(@Param('userId') userId: string) {
    return this.brandProfilesService.findByUserId(userId);
  }
}
