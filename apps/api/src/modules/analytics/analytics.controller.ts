import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Analytics')
@Controller({ path: 'analytics', version: '1' })
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('brand')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get brand campaign performance & budget analytics' })
  getBrandAnalytics(@CurrentUser('id') brandId: string) {
    return this.analyticsService.getBrandAnalytics(brandId);
  }

  @Get('creator')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get creator earnings & application analytics' })
  getCreatorAnalytics(@CurrentUser('id') creatorId: string) {
    return this.analyticsService.getCreatorAnalytics(creatorId);
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get global platform statistics (Admin only)' })
  getAdminAnalytics() {
    return this.analyticsService.getAdminAnalytics();
  }
}
