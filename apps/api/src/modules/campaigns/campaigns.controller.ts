import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { QueryCampaignsDto } from './dto/query-campaigns.dto';
import { ApplyCampaignDto } from './dto/apply-campaign.dto';
import { SubmitProofDto } from './dto/submit-proof.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Campaigns')
@Controller({ path: 'campaigns', version: '1' })
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  // ── Public & General Endpoints ─────────────────────────────────

  @Public()
  @Get()
  @ApiOperation({ summary: 'Browse/search published campaigns with filters & pagination' })
  findAll(@Query() query: QueryCampaignsDto) {
    return this.campaignsService.findAll(query);
  }

  @Get('my')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get all campaigns owned by the authenticated brand' })
  findMyCampaigns(
    @CurrentUser('id') brandId: string,
    @Query() query: QueryCampaignsDto,
  ) {
    return this.campaignsService.findByBrand(brandId, query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific campaign' })
  findOne(@Param('id') id: string) {
    return this.campaignsService.findOne(id);
  }

  // ── Brand Campaign Management ──────────────────────────────────

  @Post()
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a new campaign draft' })
  create(
    @CurrentUser('id') brandId: string,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaignsService.create(brandId, dto);
  }

  @Put(':id')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update an existing campaign' })
  update(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.campaignsService.update(brandId, id, dto);
  }

  @Patch(':id/publish')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Publish a draft or paused campaign' })
  publish(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.publish(brandId, id);
  }

  @Patch(':id/pause')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Pause a published campaign' })
  pause(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.pause(brandId, id);
  }

  @Patch(':id/close')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Close a campaign' })
  close(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.close(brandId, id);
  }

  @Delete(':id')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a draft campaign' })
  delete(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.delete(brandId, id);
  }

  @Get(':id/applications')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get all applicants for a brand campaign' })
  getApplicationsForCampaign(
    @CurrentUser('id') brandId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.getApplicationsForCampaign(brandId, id);
  }

  // ── Creator Application Workflows ──────────────────────────────

  @Post(':id/apply')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Apply to a published campaign' })
  apply(
    @CurrentUser('id') creatorId: string,
    @Param('id') id: string,
    @Body() dto: ApplyCampaignDto,
  ) {
    return this.campaignsService.apply(creatorId, id, dto);
  }

  @Get('my/applications')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get creator applications history' })
  getMyApplications(@CurrentUser('id') creatorId: string) {
    return this.campaignsService.getMyApplications(creatorId);
  }

  @Patch('applications/:applicationId/approve')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Approve an applicant for campaign' })
  approveApplicant(
    @CurrentUser('id') brandId: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: ReviewApplicationDto,
  ) {
    return this.campaignsService.approveApplicant(brandId, applicationId, dto);
  }

  @Patch('applications/:applicationId/reject')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Reject an applicant for campaign' })
  rejectApplicant(
    @CurrentUser('id') brandId: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: ReviewApplicationDto,
  ) {
    return this.campaignsService.rejectApplicant(brandId, applicationId, dto);
  }

  @Post('applications/:applicationId/proof')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Submit proof of campaign completion' })
  submitProof(
    @CurrentUser('id') creatorId: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: SubmitProofDto,
  ) {
    return this.campaignsService.submitProof(creatorId, applicationId, dto);
  }

  @Patch('applications/:applicationId/approve-proof')
  @Roles(UserRole.BRAND)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Approve submitted proof and credit creator wallet' })
  approveProof(
    @CurrentUser('id') brandId: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: ReviewApplicationDto,
  ) {
    return this.campaignsService.approveProofAndCreditWallet(brandId, applicationId, dto);
  }
}
